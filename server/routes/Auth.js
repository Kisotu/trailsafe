import express from "express";
import AuthController from "../controllers/AuthController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Public routes
// Signup
router.post("/signup", AuthController.signup);

// Signin
router.post("/signin", AuthController.signin);

// Protected routes
// Get current user info (requires authentication)
router.get("/me", authenticateToken, AuthController.me);

export default router;
