const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { USER_ROLES } = require("../config/constants");

/**
 * Helper to generate a signed JWT token for a user.
 */
const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured in environment variables.");
  }
  return jwt.sign({ id: userId }, secret, { expiresIn: "7d" });
};

/**
 * Format safe user object without password.
 */
const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  hostelBlock: user.hostelBlock,
  roomNumber: user.roomNumber,
  enrollmentId: user.enrollmentId,
  specialization: user.specialization,
  createdAt: user.createdAt,
});

// @desc    Register a new user account
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = "student",
      phone = "",
      hostelBlock = "",
      roomNumber = "",
      enrollmentId = "",
      specialization = "",
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please provide name, email, and password.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    if (!USER_ROLES.includes(role)) {
      return res.status(400).json({
        message: "Invalid user role selected.",
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role,
      phone,
      hostelBlock,
      roomNumber,
      enrollmentId,
      specialization,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      message: "Account created successfully.",
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to register user.",
    });
  }
};

// @desc    Log in user and return JWT token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter both email and password.",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const isPasswordValid = await user.matchPassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // If login page sends the selected role tab, ensure the account matches that role
    if (role && user.role !== role) {
      return res.status(403).json({
        message: `This account is registered as "${user.role}". Please select the "${user.role}" login tab.`,
      });
    }

    const token = generateToken(user._id);

    res.json({
      message: "Login successful.",
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Login failed.",
    });
  }
};

// @desc    Get current logged-in user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
  res.json({ user: formatUserResponse(req.user) });
};

// @desc    Update current logged-in user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const {
      name,
      phone,
      hostelBlock,
      roomNumber,
      enrollmentId,
      specialization,
    } = req.body;

    if (name !== undefined && name.trim()) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (hostelBlock !== undefined) user.hostelBlock = hostelBlock.trim();
    if (roomNumber !== undefined) user.roomNumber = roomNumber.trim();
    if (enrollmentId !== undefined) user.enrollmentId = enrollmentId.trim();
    if (specialization !== undefined) user.specialization = specialization.trim();

    await user.save();

    res.json({
      message: "Profile updated successfully.",
      user: formatUserResponse(user),
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to update profile.",
    });
  }
};

// @desc    Change password for current user
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Please provide both current password and new password.",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters long.",
      });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        message: "Current password is incorrect.",
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: "Password changed successfully." });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to change password.",
    });
  }
};

// @desc    Get all maintenance staff members (for warden assignment dropdown)
// @route   GET /api/auth/staff
// @access  Private (Warden only)
const getStaffList = async (req, res) => {
  try {
    const staffMembers = await User.find({ role: "staff" })
      .select("-password")
      .sort({ name: 1 });
    res.json({ staff: staffMembers });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to fetch maintenance staff list.",
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  getStaffList,
};
