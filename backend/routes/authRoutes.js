const express = require("express");
const {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  getStaffList,
} = require("../controllers/authController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);
router.get("/staff", protect, authorize("warden"), getStaffList);

module.exports = router;
