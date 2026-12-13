const express = require("express");
const {
  analyzeImage,
  getMyInspections,
} = require("../controllers/aiController");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post(
  "/analyze",
  protect,
  authorize("student"),
  upload.single("image"),
  analyzeImage
);
router.get("/history", protect, authorize("student"), getMyInspections);

module.exports = router;
