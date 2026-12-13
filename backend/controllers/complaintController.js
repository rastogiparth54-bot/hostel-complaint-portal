const Complaint = require("../models/Complaint");
const User = require("../models/User");
const AIInspection = require("../models/AIInspection");
const {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  COMPLAINT_PRIORITIES,
} = require("../config/constants");

/**
 * Helper to build filter query from request query parameters.
 */
const buildComplaintFilter = (query) => {
  const filter = {};
  if (query.status && query.status !== "All") {
    filter.status = query.status;
  }
  if (query.category && query.category !== "All") {
    filter.category = query.category;
  }
  if (query.priority && query.priority !== "All") {
    filter.priority = query.priority;
  }
  if (query.search && query.search.trim()) {
    const regex = new RegExp(query.search.trim(), "i");
    filter.$or = [
      { title: regex },
      { description: regex },
      { hostelBlock: regex },
      { roomNumber: regex },
    ];
  }
  return filter;
};

// @desc    Create a new complaint (Student)
// @route   POST /api/complaints
// @access  Private (Student)
const createComplaint = async (req, res) => {
  try {
    const {
      title,
      category,
      description,
      priority = "Medium",
      hostelBlock,
      roomNumber,
      existingImageUrl = "",
      aiInspectionId = null,
    } = req.body;

    if (!title || !category || !description || !hostelBlock || !roomNumber) {
      return res.status(400).json({
        message:
          "Please fill in title, category, description, hostel block, and room number.",
      });
    }

    if (!COMPLAINT_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: "Invalid complaint category." });
    }

    if (!COMPLAINT_PRIORITIES.includes(priority)) {
      return res.status(400).json({ message: "Invalid priority value." });
    }

    let imageUrl = existingImageUrl;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    let validInspectionId = null;
    if (aiInspectionId) {
      const inspection = await AIInspection.findById(aiInspectionId);
      if (inspection) {
        validInspectionId = inspection._id;
        if (!imageUrl) {
          imageUrl = inspection.imageUrl;
        }
      }
    }

    const complaint = await Complaint.create({
      student: req.user._id,
      title: title.trim(),
      category,
      description: description.trim(),
      priority,
      status: "Pending",
      hostelBlock: hostelBlock.trim(),
      roomNumber: roomNumber.trim(),
      imageUrl,
      aiInspection: validInspectionId,
      statusHistory: [
        {
          status: "Pending",
          updatedBy: req.user._id,
          updatedByName: req.user.name,
          updatedByRole: req.user.role,
          note: "Complaint submitted by student.",
          updatedAt: new Date(),
        },
      ],
    });

    const populated = await Complaint.findById(complaint._id)
      .populate("student", "name email hostelBlock roomNumber phone enrollmentId")
      .populate("aiInspection");

    res.status(201).json({
      message: "Complaint submitted successfully.",
      complaint: populated,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to submit complaint.",
    });
  }
};

// @desc    Get complaints belonging to logged-in student
// @route   GET /api/complaints/my
// @access  Private (Student)
const getMyComplaints = async (req, res) => {
  try {
    const filter = {
      student: req.user._id,
      ...buildComplaintFilter(req.query),
    };

    const complaints = await Complaint.find(filter)
      .populate("assignedTo", "name email phone specialization")
      .populate("aiInspection")
      .sort({ createdAt: -1 });

    res.json({ complaints });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to load your complaints.",
    });
  }
};

// @desc    Get all complaints across hostel (Warden)
// @route   GET /api/complaints/all
// @access  Private (Warden)
const getAllComplaints = async (req, res) => {
  try {
    const filter = buildComplaintFilter(req.query);

    const complaints = await Complaint.find(filter)
      .populate("student", "name email phone hostelBlock roomNumber enrollmentId")
      .populate("assignedTo", "name email phone specialization")
      .populate("aiInspection")
      .sort({ createdAt: -1 });

    res.json({ complaints });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to load all complaints.",
    });
  }
};

// @desc    Get complaints assigned to logged-in maintenance staff
// @route   GET /api/complaints/assigned
// @access  Private (Staff)
const getAssignedComplaints = async (req, res) => {
  try {
    const filter = {
      assignedTo: req.user._id,
      ...buildComplaintFilter(req.query),
    };

    const complaints = await Complaint.find(filter)
      .populate("student", "name email phone hostelBlock roomNumber")
      .populate("aiInspection")
      .sort({ updatedAt: -1 });

    res.json({ complaints });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to load assigned complaints.",
    });
  }
};

// @desc    Get a single complaint by ID
// @route   GET /api/complaints/:id
// @access  Private
const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate("student", "name email phone hostelBlock roomNumber enrollmentId")
      .populate("assignedTo", "name email phone specialization")
      .populate("aiInspection");

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found." });
    }

    const isOwner =
      complaint.student._id.toString() === req.user._id.toString();
    const isAssignedStaff =
      complaint.assignedTo &&
      complaint.assignedTo._id.toString() === req.user._id.toString();
    const isWarden = req.user.role === "warden";

    if (!isOwner && !isAssignedStaff && !isWarden) {
      return res.status(403).json({
        message: "You do not have permission to view this complaint.",
      });
    }

    res.json({ complaint });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to fetch complaint details.",
    });
  }
};

// @desc    Assign complaint to maintenance staff (Warden)
// @route   PUT /api/complaints/:id/assign
// @access  Private (Warden)
const assignComplaint = async (req, res) => {
  try {
    const { staffId, note = "" } = req.body;
    if (!staffId) {
      return res.status(400).json({
        message: "Please select a maintenance staff member.",
      });
    }

    const staffMember = await User.findOne({ _id: staffId, role: "staff" });
    if (!staffMember) {
      return res.status(404).json({
        message: "Selected maintenance staff member was not found.",
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found." });
    }

    complaint.assignedTo = staffMember._id;
    if (complaint.status === "Pending") {
      complaint.status = "Assigned";
    }

    complaint.statusHistory.push({
      status: complaint.status,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: req.user.role,
      note:
        note.trim() ||
        `Assigned to ${staffMember.name}${
          staffMember.specialization ? ` (${staffMember.specialization})` : ""
        }.`,
      updatedAt: new Date(),
    });

    await complaint.save();

    const updated = await Complaint.findById(complaint._id)
      .populate("student", "name email phone hostelBlock roomNumber enrollmentId")
      .populate("assignedTo", "name email phone specialization")
      .populate("aiInspection");

    res.json({
      message: `Complaint assigned to ${staffMember.name}.`,
      complaint: updated,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to assign complaint.",
    });
  }
};

// @desc    Update complaint priority (Warden)
// @route   PUT /api/complaints/:id/priority
// @access  Private (Warden)
const updatePriority = async (req, res) => {
  try {
    const { priority } = req.body;
    if (!COMPLAINT_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        message: "Priority must be Low, Medium, or High.",
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found." });
    }

    const previousPriority = complaint.priority;
    complaint.priority = priority;
    complaint.statusHistory.push({
      status: complaint.status,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: req.user.role,
      note: `Priority changed from ${previousPriority} to ${priority}.`,
      updatedAt: new Date(),
    });

    await complaint.save();

    const updated = await Complaint.findById(complaint._id)
      .populate("student", "name email phone hostelBlock roomNumber enrollmentId")
      .populate("assignedTo", "name email phone specialization")
      .populate("aiInspection");

    res.json({
      message: `Complaint priority updated to ${priority}.`,
      complaint: updated,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to update priority.",
    });
  }
};

// @desc    Update complaint status and repair notes (Staff or Warden)
// @route   PUT /api/complaints/:id/status
// @access  Private (Staff or Warden)
const updateComplaintStatus = async (req, res) => {
  try {
    const { status, staffNotes } = req.body;

    if (!COMPLAINT_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${COMPLAINT_STATUSES.join(", ")}`,
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found." });
    }

    if (req.user.role === "staff") {
      if (
        !complaint.assignedTo ||
        complaint.assignedTo.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "You can only update complaints assigned to you.",
        });
      }
    }

    complaint.status = status;
    if (staffNotes !== undefined) {
      complaint.staffNotes = staffNotes.trim();
    }

    complaint.statusHistory.push({
      status,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: req.user.role,
      note:
        staffNotes && staffNotes.trim()
          ? staffNotes.trim()
          : `Status updated to ${status}.`,
      updatedAt: new Date(),
    });

    await complaint.save();

    const updated = await Complaint.findById(complaint._id)
      .populate("student", "name email phone hostelBlock roomNumber enrollmentId")
      .populate("assignedTo", "name email phone specialization")
      .populate("aiInspection");

    res.json({
      message: `Complaint marked as ${status}.`,
      complaint: updated,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to update complaint status.",
    });
  }
};

// @desc    Submit student feedback after complaint is resolved
// @route   POST /api/complaints/:id/feedback
// @access  Private (Student)
const submitFeedback = async (req, res) => {
  try {
    const { rating, comment = "", closeComplaint = false } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Please provide a rating between 1 and 5 stars.",
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found." });
    }

    if (complaint.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You can only submit feedback for your own complaints.",
      });
    }

    if (!["Resolved", "Closed"].includes(complaint.status)) {
      return res.status(400).json({
        message:
          "Feedback can only be submitted once the complaint is Resolved or Closed.",
      });
    }

    complaint.feedback = {
      rating: Number(rating),
      comment: comment.trim(),
      submittedAt: new Date(),
    };

    if (closeComplaint && complaint.status === "Resolved") {
      complaint.status = "Closed";
      complaint.statusHistory.push({
        status: "Closed",
        updatedBy: req.user._id,
        updatedByName: req.user.name,
        updatedByRole: req.user.role,
        note: "Student submitted feedback and closed the complaint.",
        updatedAt: new Date(),
      });
    }

    await complaint.save();

    const updated = await Complaint.findById(complaint._id)
      .populate("student", "name email phone hostelBlock roomNumber enrollmentId")
      .populate("assignedTo", "name email phone specialization")
      .populate("aiInspection");

    res.json({
      message: "Thank you for your feedback!",
      complaint: updated,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to submit feedback.",
    });
  }
};

// @desc    Get dashboard statistics tailored to user role
// @route   GET /api/complaints/stats
// @access  Private
const getDashboardStats = async (req, res) => {
  try {
    let matchFilter = {};
    if (req.user.role === "student") {
      matchFilter = { student: req.user._id };
    } else if (req.user.role === "staff") {
      matchFilter = { assignedTo: req.user._id };
    }

    const complaints = await Complaint.find(matchFilter).select(
      "status category priority aiInspection"
    );

    const statusCounts = {
      Pending: 0,
      Assigned: 0,
      "In Progress": 0,
      Resolved: 0,
      Closed: 0,
    };

    const categoryCounts = {};
    COMPLAINT_CATEGORIES.forEach((cat) => {
      categoryCounts[cat] = 0;
    });

    const priorityCounts = {
      Low: 0,
      Medium: 0,
      High: 0,
    };

    let aiAssistedCount = 0;

    complaints.forEach((c) => {
      if (statusCounts[c.status] !== undefined) statusCounts[c.status] += 1;
      if (categoryCounts[c.category] !== undefined) {
        categoryCounts[c.category] += 1;
      }
      if (priorityCounts[c.priority] !== undefined) {
        priorityCounts[c.priority] += 1;
      }
      if (c.aiInspection) aiAssistedCount += 1;
    });

    const total = complaints.length;
    const activeCount =
      statusCounts.Pending +
      statusCounts.Assigned +
      statusCounts["In Progress"];
    const completedCount = statusCounts.Resolved + statusCounts.Closed;

    res.json({
      stats: {
        total,
        activeCount,
        completedCount,
        aiAssistedCount,
        statusCounts,
        categoryCounts,
        priorityCounts,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to calculate dashboard statistics.",
    });
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getAssignedComplaints,
  getComplaintById,
  assignComplaint,
  updatePriority,
  updateComplaintStatus,
  submitFeedback,
  getDashboardStats,
};
