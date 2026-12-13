const fs = require("fs");
const axios = require("axios");
const AIInspection = require("../models/AIInspection");
const {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
} = require("../config/constants");

const VISION_PROMPT = `You are a hostel maintenance inspection AI assistant.
Analyze the uploaded image carefully for visible hostel maintenance issues such as:
- Water seepage on walls or damp patches
- Water leakage from pipes or taps
- Ceiling damage or peeling paint
- Wall cracks
- Broken switches or damaged electrical fittings
- Broken doors, locks, or windows
- Damaged furniture (beds, chairs, desks, cupboards)
- Dirty washrooms or unhygienic surroundings
- Internet/router/cable damage or mess/food hygiene issues

Important limitation: A camera image only shows visible surface signs of damage and CANNOT confirm hidden pipe leakage inside walls or internal electrical faults. Mention this limitation when relevant.

Return ONLY a valid JSON object with these exact keys:
{
  "detectedProblem": "Short 2-5 word title of the visible issue (e.g. Water Seepage on Wall, Broken Electrical Switch, No Visible Issue Found)",
  "category": "Must be EXACTLY one of: Water seepage | Plumbing | Electrical problems | Internet problems | Mess problems | Cleaning | Furniture damage | Other problems",
  "description": "2-3 clear sentences describing what is visibly observed in the image.",
  "severity": "Must be EXACTLY one of: Low | Medium | High",
  "suggestedSolution": "Practical next step for hostel maintenance staff and student safety.",
  "confidenceScore": 85
}

Rules:
- "confidenceScore" should be an integer from 0 to 100 representing your visual confidence (or null if uncertain).
- If no clear maintenance issue is visible, set detectedProblem to "No Major Damage Visible", category to "Other problems", severity to "Low", and explain clearly in description.`;

/**
 * Safely extract and parse JSON from an AI response string.
 */
const parseAiJson = (rawText) => {
  if (!rawText) {
    throw new Error("Empty response received from AI Vision API.");
  }
  const cleaned = rawText
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("AI Vision API did not return structured JSON.");
  }
  return JSON.parse(cleaned.slice(start, end + 1));
};

/**
 * Normalize category and severity so they always match our database enums.
 */
const normalizeAiResult = (parsed) => {
  const categoryMatch = COMPLAINT_CATEGORIES.find(
    (c) => c.toLowerCase() === String(parsed.category || "").toLowerCase().trim()
  );
  const severityMatch = COMPLAINT_PRIORITIES.find(
    (p) => p.toLowerCase() === String(parsed.severity || "").toLowerCase().trim()
  );

  let confidence = null;
  if (
    typeof parsed.confidenceScore === "number" &&
    !Number.isNaN(parsed.confidenceScore)
  ) {
    confidence = Math.min(100, Math.max(0, Math.round(parsed.confidenceScore)));
  }

  return {
    detectedProblem:
      String(parsed.detectedProblem || "Hostel Maintenance Issue").trim(),
    category: categoryMatch || "Other problems",
    description:
      String(
        parsed.description || "Visible maintenance issue detected in the image."
      ).trim(),
    severity: severityMatch || "Medium",
    suggestedSolution:
      String(
        parsed.suggestedSolution ||
          "Ask maintenance staff to inspect the area on-site."
      ).trim(),
    confidenceScore: confidence,
  };
};

/**
 * Call Google Gemini Vision API via REST using Axios.
 */
const analyzeWithGemini = async (base64Image, mimeType) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    const err = new Error(
      "AI Vision API key is not configured. Please set GEMINI_API_KEY in backend/.env and restart the server."
    );
    err.statusCode = 503;
    err.code = "AI_KEY_NOT_CONFIGURED";
    throw err;
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await axios.post(
    endpoint,
    {
      contents: [
        {
          parts: [
            { text: VISION_PROMPT },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64Image,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    },
    { timeout: 30000 }
  );

  const candidateText =
    response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return parseAiJson(candidateText);
};

/**
 * Call OpenAI Vision API via REST using Axios.
 */
const analyzeWithOpenAI = async (base64Image, mimeType) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === "your_openai_api_key_here") {
    const err = new Error(
      "AI Vision API key is not configured. Please set OPENAI_API_KEY in backend/.env and restart the server."
    );
    err.statusCode = 503;
    err.code = "AI_KEY_NOT_CONFIGURED";
    throw err;
  }

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const response = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: VISION_PROMPT },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      max_tokens: 500,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: 30000,
    }
  );

  const content = response.data?.choices?.[0]?.message?.content || "";
  return parseAiJson(content);
};

// @desc    Analyze an uploaded or camera-captured hostel image using real AI Vision API
// @route   POST /api/ai/analyze
// @access  Private (Student)
const analyzeImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please capture or upload an image before clicking Analyze Image.",
      });
    }

    const provider = (process.env.AI_PROVIDER || "gemini").toLowerCase().trim();
    const imageBuffer = fs.readFileSync(req.file.path);
    const base64Image = imageBuffer.toString("base64");
    const mimeType = req.file.mimetype || "image/jpeg";

    let rawParsed;
    if (provider === "openai") {
      rawParsed = await analyzeWithOpenAI(base64Image, mimeType);
    } else if (provider === "gemini") {
      rawParsed = await analyzeWithGemini(base64Image, mimeType);
    } else {
      return res.status(400).json({
        message: `Unsupported AI_PROVIDER "${provider}". Use "gemini" or "openai" in backend/.env.`,
      });
    }

    const normalized = normalizeAiResult(rawParsed);
    const imageUrl = `/uploads/${req.file.filename}`;

    const inspection = await AIInspection.create({
      user: req.user._id,
      imageUrl,
      detectedProblem: normalized.detectedProblem,
      category: normalized.category,
      description: normalized.description,
      severity: normalized.severity,
      suggestedSolution: normalized.suggestedSolution,
      confidenceScore: normalized.confidenceScore,
      provider,
    });

    res.json({
      message: "Image analyzed successfully by AI Vision API.",
      inspection,
    });
  } catch (error) {
    // Delete uploaded file if AI analysis could not run so we don't leave orphan files
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlink(req.file.path, () => {});
    }

    if (error.code === "AI_KEY_NOT_CONFIGURED") {
      return res.status(error.statusCode || 503).json({
        code: error.code,
        message: error.message,
      });
    }

    const apiErrorMsg =
      error.response?.data?.error?.message ||
      error.message ||
      "Failed to analyze image with AI Vision API.";

    res.status(error.response?.status || 500).json({
      message: `AI Vision API Error: ${apiErrorMsg}`,
    });
  }
};

// @desc    Get AI inspection history for logged-in student
// @route   GET /api/ai/history
// @access  Private (Student)
const getMyInspections = async (req, res) => {
  try {
    const inspections = await AIInspection.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ inspections });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to load AI inspection history.",
    });
  }
};

module.exports = { analyzeImage, getMyInspections };
