const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// Utility function to generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      ...(user.name && { name: user.name })
    },
    process.env.JWT_SECRET,
    { expiresIn: "24h" }
  );
};

// Utility function to validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Utility function to format user response
const formatUserResponse = (user) => {
  const response = {
    id: user.id,
    email: user.email,
    role: user.role,
    created_at: user.created_at
  };
  
  if (user.role === 'user' && user.name) {
    response.name = user.name;
  }
  
  return response;
};

/**
 * Register a new user
 */
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Input validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: "Name, email and password are required for user registration"
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid email address"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 6 characters long"
      });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: "Name must be at least 2 characters long"
      });
    }

    // Check if email already exists
    const [existingUser] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [email.toLowerCase()]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        error: "Email already registered"
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert new user
    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, role, created_at) VALUES (?, ?, ?, 'user', NOW())",
      [name.trim(), email.toLowerCase(), hashedPassword]
    );

    // Generate JWT token
    const token = generateToken({
      id: result.insertId,
      email: email.toLowerCase(),
      role: "user",
      name: name.trim()
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        token,
        user: {
          id: result.insertId,
          name: name.trim(),
          email: email.toLowerCase(),
          role: "user"
        }
      }
    });

  } catch (error) {
    console.error("User registration error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
};

/**
 * Register a new admin
 */
exports.registerAdmin = async (req, res) => {
  try {
    const { email, password, adminSecret } = req.body;

    // Input validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email and password are required for admin registration"
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid email address"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: "Admin password must be at least 8 characters long"
      });
    }

    // Verify admin secret key
    if (adminSecret !== process.env.ADMIN_SECRET_KEY) {
      return res.status(403).json({
        success: false,
        error: "Invalid admin secret key"
      });
    }

    // Check if email already exists
    const [existingUser] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [email.toLowerCase()]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        error: "Email already registered"
      });
    }

    // Hash password with higher rounds for admin
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert new admin
    const [result] = await pool.query(
      "INSERT INTO users (email, password, role, created_at) VALUES (?, ?, 'admin', NOW())",
      [email.toLowerCase(), hashedPassword]
    );

    // Generate JWT token
    const token = generateToken({
      id: result.insertId,
      email: email.toLowerCase(),
      role: "admin"
    });

    res.status(201).json({
      success: true,
      message: "Admin registered successfully",
      data: {
        token,
        user: {
          id: result.insertId,
          email: email.toLowerCase(),
          role: "admin"
        }
      }
    });

  } catch (error) {
    console.error("Admin registration error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
};

/**
 * Universal login for both users and admins
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Input validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email and password are required"
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid email address"
      });
    }

    // Find user by email
    const [users] = await pool.query(
      "SELECT id, name, email, password, role, created_at FROM users WHERE email = ?",
      [email.toLowerCase()]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password"
      });
    }

    const user = users[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password"
      });
    }

    // Generate JWT token
    const token = generateToken(user);

    res.status(200).json({
      success: true,
      message: `${user.role} login successful`,
      data: {
        token,
        user: formatUserResponse(user)
      }
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
};

/**
 * Request password reset
 */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Email is required"
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid email address"
      });
    }

    // Check if user exists
    const [users] = await pool.query(
      "SELECT id, role FROM users WHERE email = ?",
      [email.toLowerCase()]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Email not found"
      });
    }

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const tokenExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Clean up old tokens for this email
    await pool.query(
      "DELETE FROM password_resets WHERE email = ?",
      [email.toLowerCase()]
    );

    // Save new token
    await pool.query(
      "INSERT INTO password_resets (email, token, expires_at, created_at) VALUES (?, ?, ?, NOW())",
      [email.toLowerCase(), resetToken, tokenExpiry]
    );

    res.status(200).json({
      success: true,
      message: "Password reset token generated successfully",
      data: {
        token: resetToken,
        userType: users[0].role,
        expiresIn: "15 minutes"
      },
      note: "In production, this token would be sent to your email"
    });

  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
};

/**
 * Reset password using token
 */
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        error: "Token and new password are required"
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 6 characters long"
      });
    }

    // Verify token and check expiration
    const [resetEntries] = await pool.query(
      "SELECT email, created_at FROM password_resets WHERE token = ? AND expires_at > NOW()",
      [token]
    );

    if (resetEntries.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid or expired token"
      });
    }

    const resetEntry = resetEntries[0];

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update user password
    await pool.query(
      "UPDATE users SET password = ?, updated_at = NOW() WHERE email = ?",
      [hashedPassword, resetEntry.email]
    );

    // Delete used token
    await pool.query(
      "DELETE FROM password_resets WHERE token = ?",
      [token]
    );

    // Get user info
    const [users] = await pool.query(
      "SELECT role FROM users WHERE email = ?",
      [resetEntry.email]
    );

    res.status(200).json({
      success: true,
      message: "Password reset successful",
      data: {
        userType: users[0].role
      }
    });

  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
};

/**
 * Get current user profile
 */
exports.getProfile = async (req, res) => {
  try {
    const [users] = await pool.query(
      "SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = ?",
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: {
        user: formatUserResponse(users[0])
      }
    });

  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
};

/**
 * Update user profile
 */
exports.updateProfile = async (req, res) => {
  try {
    const { name } = req.body;

    // Only users can update their name (admins don't have names)
    if (req.user.role !== 'user') {
      return res.status(403).json({
        success: false,
        error: "Only users can update their profile"
      });
    }

    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: "Name must be at least 2 characters long"
      });
    }

    // Update user name
    await pool.query(
      "UPDATE users SET name = ?, updated_at = NOW() WHERE id = ?",
      [name.trim(), req.user.id]
    );

    // Get updated user info
    const [users] = await pool.query(
      "SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = ?",
      [req.user.id]
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: {
        user: formatUserResponse(users[0])
      }
    });

  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
};

/**
 * Change password
 */
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: "Current password and new password are required"
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: "New password must be at least 6 characters long"
      });
    }

    // Get current user with password
    const [users] = await pool.query(
      "SELECT password FROM users WHERE id = ?",
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, users[0].password);

    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        error: "Current password is incorrect"
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await pool.query(
      "UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?",
      [hashedPassword, req.user.id]
    );

    res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });

  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
};

/**
 * Logout user
 */
exports.logout = async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Logged out successfully. Please remove the token from client storage."
  });
};