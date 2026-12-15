
const express = require("express");
const router = express.Router();

const {
  signup,
  login,
  forgotPassword,
  verifyOtp,
  resetPassword
} = require("../controllers/authController");

// Student Signup API
router.post("/auth/signup", signup);

// Student Login API
router.post("/auth/login", login);

// Generate Demo OTP
router.post("/auth/forgot-password", forgotPassword);

// Verify OTP
router.post("/auth/verify-otp", verifyOtp);

// Reset Password
router.post("/auth/reset-password", resetPassword);

module.exports = router;
