
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const generateToken = (userId) => {
  return jwt.sign(
    { id: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// ===============================
// STUDENT SIGNUP
// ===============================

const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    const cleanName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 60) {
      return res.status(400).json({
        message: "Name must be between 2 and 60 characters"
      });
    }

    if (
      !isValidEmail(normalizedEmail) ||
      normalizedEmail.length > 254
    ) {
      return res.status(400).json({
        message: "Enter a valid email address"
      });
    }

    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({
        message: "Password must be between 8 and 72 characters"
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: cleanName,
      email: normalizedEmail,
      password: hashedPassword
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      message: "Signup successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Signup error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid signup details"
      });
    }

    return res.status(500).json({
      message: "Signup failed"
    });
  }
};

// ===============================
// STUDENT LOGIN
// ===============================

const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (
      !isValidEmail(normalizedEmail) ||
      normalizedEmail.length > 254
    ) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const user = await User.findOne({
      email: normalizedEmail
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      message: "Login failed"
    });
  }
};

// ===============================
// PASSWORD RECOVERY HELPERS
// ===============================

const hashValue = (value) => {
  return crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(value)
    .digest("hex");
};

const isDemoAllowed = (email) => {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.DEMO_OTP_ENABLED === "true" &&
    typeof email === "string" &&
    email === process.env.DEMO_RESET_EMAIL?.trim().toLowerCase()
  );
};

// ===============================
// GENERATE DEMO OTP
// ===============================

const forgotPassword = async (req, res) => {
  try {
    const email = String(req.body?.email || "")
      .trim()
      .toLowerCase();

    if (!isDemoAllowed(email)) {
      return res.status(403).json({
        message: "Demo reset is available only for the test account"
      });
    }

    const user = await User.findOne({
      email,
      role: "student"
    });

    if (!user) {
      return res.status(404).json({
        message: "Test account not found"
      });
    }

    const otp = crypto
      .randomInt(100000, 1000000)
      .toString();

    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          resetOtpHash: hashValue(otp),
          resetOtpExpires: new Date(
            Date.now() + 5 * 60 * 1000
          ),
          resetOtpAttempts: 0
        },
        $unset: {
          resetTokenHash: "",
          resetTokenExpires: ""
        }
      }
    );

    return res.status(200).json({
      message: "Demo OTP generated successfully",
      demoOtp: otp,
      expiresIn: 300
    });

  } catch (error) {
    console.error(
      "Forgot password error:",
      error.message
    );

    return res.status(500).json({
      message: "Could not generate OTP"
    });
  }
};

// ===============================
// VERIFY OTP
// ===============================

const verifyOtp = async (req, res) => {
  try {
    const email = String(req.body?.email || "")
      .trim()
      .toLowerCase();

    const otp = String(req.body?.otp || "").trim();

    if (!isDemoAllowed(email)) {
      return res.status(403).json({
        message: "Demo reset is not available"
      });
    }

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        message: "Enter a valid 6-digit OTP"
      });
    }

    const resetToken = crypto
      .randomBytes(32)
      .toString("hex");

    const user = await User.findOneAndUpdate(
      {
        email,
        role: "student",
        resetOtpHash: hashValue(otp),
        resetOtpExpires: {
          $gt: new Date()
        },
        resetOtpAttempts: {
          $lt: 5
        }
      },
      {
        $set: {
          resetTokenHash: hashValue(resetToken),
          resetTokenExpires: new Date(
            Date.now() + 5 * 60 * 1000
          )
        },
        $unset: {
          resetOtpHash: "",
          resetOtpExpires: "",
          resetOtpAttempts: ""
        }
      }
    );

    if (!user) {
      await User.updateOne(
        {
          email,
          role: "student",
          resetOtpExpires: {
            $gt: new Date()
          },
          resetOtpAttempts: {
            $lt: 5
          }
        },
        {
          $inc: {
            resetOtpAttempts: 1
          }
        }
      );

      return res.status(400).json({
        message: "Invalid or expired OTP, or attempt limit reached"
      });
    }

    return res.status(200).json({
      message: "OTP verified successfully",
      resetToken
    });

  } catch (error) {
    console.error(
      "OTP verification error:",
      error.message
    );

    return res.status(500).json({
      message: "OTP verification failed"
    });
  }
};

// ===============================
// RESET PASSWORD
// ===============================

const resetPassword = async (req, res) => {
  try {
    const { resetToken, password } = req.body || {};

    const email = String(req.body?.email || "")
      .trim()
      .toLowerCase();

    if (!isDemoAllowed(email)) {
      return res.status(403).json({
        message: "Demo reset is not available"
      });
    }

    if (
      typeof resetToken !== "string" ||
      !/^[a-f0-9]{64}$/.test(resetToken)
    ) {
      return res.status(400).json({
        message: "Invalid reset token"
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      return res.status(400).json({
        message: "Use 8-72 bytes with uppercase, lowercase and a number"
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    const user = await User.findOneAndUpdate(
      {
        email,
        role: "student",
        resetTokenHash: hashValue(resetToken),
        resetTokenExpires: {
          $gt: new Date()
        }
      },
      {
        $set: {
          password: hashedPassword
        },
        $unset: {
          resetOtpHash: "",
          resetOtpExpires: "",
          resetOtpAttempts: "",
          resetTokenHash: "",
          resetTokenExpires: ""
        }
      }
    );

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired reset session"
      });
    }

    return res.status(200).json({
      message: "Password reset successfully. Please login."
    });

  } catch (error) {
    console.error(
      "Reset password error:",
      error.message
    );

    return res.status(500).json({
      message: "Password reset failed"
    });
  }
};

// ===============================
// EXPORT ALL CONTROLLERS
// ===============================

module.exports = {
  signup,
  login,
  forgotPassword,
  verifyOtp,
  resetPassword
};
