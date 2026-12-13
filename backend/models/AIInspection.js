const mongoose = require("mongoose");
const {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
} = require("../config/constants");

const aiInspectionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    detectedProblem: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: COMPLAINT_CATEGORIES,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    severity: {
      type: String,
      enum: COMPLAINT_PRIORITIES,
      required: true,
    },
    suggestedSolution: {
      type: String,
      required: true,
    },
    confidenceScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    limitationsNote: {
      type: String,
      default:
        "Camera inspection detects visible surface signs of damage only and cannot confirm hidden pipe leakage or internal electrical faults.",
    },
    provider: {
      type: String,
      default: "gemini",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AIInspection", aiInspectionSchema);
