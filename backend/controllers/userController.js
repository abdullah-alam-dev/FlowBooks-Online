import User from '../models/User.js'
import jwt from "jsonwebtoken";

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXP || "7d",
  });
};

// @desc    Register new user
// @route   POST /api/users/register
// @access  Public
const registerUserController = async (req, res) => {
  try {
    const {
      email,
      password,
      company_name,
      accounting_method,
      fiscal_year_start,
      currency,
      timezone,
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: "User already exists with this email",
      });
    }

    // Create user
    const user = await User.create({
      email,
      password_hash: password, // Will be hashed by the beforeCreate hook
      company_name,
      accounting_method: accounting_method || "accrual",
      fiscal_year_start: fiscal_year_start || "2024-01-01",
      currency: currency || "USD",
      timezone: timezone || "UTC",
    });

    // Generate token
    const token = generateToken(user.id);

    // Return user data (without password)
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: user.toSafeObject(),
        token,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Login user
// @route   POST /api/users/login
// @access  Public
const loginUserController = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password",
      });
    }

    // Check password
    const isPasswordValid = await user.checkPassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password",
      });
    }

    // Generate token
    const token = generateToken(user.id);

    res.json({
      success: true,
      message: "Login successful",
      data: {
        user: user.toSafeObject(),
        token,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Logout user
// @route   POST /api/users/logout
// @access  Private
const logoutUserController = async (req, res) => {
  try {
    // In a real app, you might blacklist the token here
    // For now, we'll just return success

    res.json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin only - you can add admin check later)
const getAllUserController = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password_hash"] },
      order: [["created_at", "DESC"]],
    });

    res.json({
      success: true,
      data: {
        users,
        count: users.length,
      },
    });
  } catch (error) {
    console.error("Get all users error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
const getUserByIdController = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      attributes: { exclude: ["password_hash"] },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error("Get user by ID error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private
const updateUserController = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      email,
      company_name,
      accounting_method,
      fiscal_year_start,
      currency,
      timezone,
    } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    // Check if email is being changed and if it's already taken
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: "Email already taken",
        });
      }
    }

    // Update user
    await user.update({
      email: email || user.email,
      company_name:
        company_name !== undefined ? company_name : user.company_name,
      accounting_method: accounting_method || user.accounting_method,
      fiscal_year_start: fiscal_year_start || user.fiscal_year_start,
      currency: currency || user.currency,
      timezone: timezone || user.timezone,
    });

    res.json({
      success: true,
      message: "User updated successfully",
      data: {
        user: user.toSafeObject(),
      },
    });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private
const deleteUserController = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    await user.destroy();

    res.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get user count
// @route   GET /api/users/count
// @access  Private
const countUserController = async (req, res) => {
  try {
    const count = await User.count();

    res.json({
      success: true,
      data: { count },
    });
  } catch (error) {
    console.error("Count users error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get current user profile
// @route   GET /api/users/me
// @access  Private
const getCurrentUserController = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ["password_hash"] },
    });

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error("Get current user error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Update current user profile
// @route   PUT /api/users/me
// @access  Private
const updateCurrentUserController = async (req, res) => {
  try {
    const {
      email,
      company_name,
      accounting_method,
      fiscal_year_start,
      currency,
      timezone,
    } = req.body;

    const user = await User.findByPk(req.user.id);

    // Check if email is being changed and if it's already taken
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: "Email already taken",
        });
      }
    }

    // Update user
    await user.update({
      email: email || user.email,
      company_name:
        company_name !== undefined ? company_name : user.company_name,
      accounting_method: accounting_method || user.accounting_method,
      fiscal_year_start: fiscal_year_start || user.fiscal_year_start,
      currency: currency || user.currency,
      timezone: timezone || user.timezone,
    });

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        user: user.toSafeObject(),
      },
    });
  } catch (error) {
    console.error("Update current user error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

export {
  registerUserController,
  loginUserController,
  logoutUserController,
  getAllUserController,
  getUserByIdController,
  updateUserController,
  updateCurrentUserController,
  countUserController,
  deleteUserController,
  getCurrentUserController
};
