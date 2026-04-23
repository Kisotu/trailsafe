import bcrypt from "bcryptjs";
import UserModel from "../models/User.js";
import { generateToken } from "../middleware/auth.js";

const AuthController = {
  // Signup
  signup: async (req, res) => {
    try {
      let { name, email, password } = req.body;

      // Trim inputs
      name = name?.trim();
      email = email?.trim();
      password = password?.trim();

      // Validate empty fields
      if (!name || !email || !password) {
        return res.status(400).json({
          status: "FAILED",
          message: "Empty input field!",
        });
      }

      // Validate name (letters and spaces only)
      if (!/^[a-zA-Z\s]*$/.test(name)) {
        return res.status(400).json({
          status: "FAILED",
          message: "Invalid name entered! Use only letters and spaces.",
        });
      }

      // Validate email format
      if (!/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) {
        return res.status(400).json({
          status: "FAILED",
          message: "Invalid email entered!",
        });
      }

      // Validate password length
      if (password.length < 8) {
        return res.status(400).json({
          status: "FAILED",
          message: "Password is too short! Minimum 8 characters required.",
        });
      }

      // Check if user already exists
      const existingUser = await UserModel.findUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          status: "FAILED",
          message: "User with provided email already exists!",
        });
      }

      // Create new user (password is hashed in the model)
      const newUser = await UserModel.createUser(name, email, password);

      // Generate JWT token
      const token = generateToken(newUser);

      res.status(201).json({
        status: "SUCCESS",
        message: "Signup successful!",
        data: {
          user: newUser,
          token,
        },
      });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({
        status: "FAILED",
        message: "An error occurred during the signup process.",
      });
    }
  },

  // Signin
  signin: async (req, res) => {
    try {
      let { email, password } = req.body;

      // Trim inputs
      email = email?.trim();
      password = password?.trim();

      // Validate empty fields
      if (!email || !password) {
        return res.status(400).json({
          status: "FAILED",
          message: "Empty credentials supplied",
        });
      }

      // Find user by email (include password for verification)
      const user = await UserModel.findUserByEmail(email);
      if (!user) {
        return res.status(401).json({
          status: "FAILED",
          message: "Invalid credentials",
        });
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          status: "FAILED",
          message: "Invalid password entered",
        });
      }

      // Prepare user data (without password)
      const userData = {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at,
        updated_at: user.updated_at,
      };

      // Generate JWT token
      const token = generateToken(userData);

      res.json({
        status: "SUCCESS",
        message: "Signin successful!",
        data: {
          user: userData,
          token,
        },
      });
    } catch (error) {
      console.error("Signin error:", error);
      res.status(500).json({
        status: "FAILED",
        message: "An error occurred during the signin process.",
      });
    }
  },

  // Get current user info
  me: async (req, res) => {
    try {
      // User info is attached by authenticateToken middleware
      const userId = req.user.id;

      // Fetch fresh user data from database
      const user = await UserModel.findUserById(userId);
      if (!user) {
        return res.status(404).json({
          status: "FAILED",
          message: "User not found",
        });
      }

      res.json({
        status: "SUCCESS",
        data: {
          user,
        },
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({
        status: "FAILED",
        message: "An error occurred while fetching user data.",
      });
    }
  },
};

export default AuthController;
