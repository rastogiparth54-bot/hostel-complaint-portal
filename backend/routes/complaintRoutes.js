const express = require("express");
const {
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
} = require("../controllers/complaintController");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/stats", protect, getDashboardStats);
router.post("/", protect, authorize("student"), upload.single("image"), createComplaint);
router.get("/my", protect, authorize("student"), getMyComplaints);
router.get("/all", protect, authorize("warden"), getAllComplaints);
router.get("/assigned", protect, authorize("staff"), getAssignedComplaints);
router.get("/:id", protect, getComplaintById);
router.put("/:id/assign", protect, authorize("warden"), assignComplaint);
router.put("/:id/priority", protect, authorize("warden"), updatePriority);
router.put(
  "/:id/status",
  protect,
  authorize("staff", "warden"),
  updateComplaintStatus
);
router.post("/:id/feedback", protect, authorize("student"), submitFeedback);

module.exports = router;
