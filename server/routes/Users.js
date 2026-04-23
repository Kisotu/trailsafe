import express from "express";
import UserController from "../controllers/UserController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Protected routes - all user routes require authentication
router.use(authenticateToken);

// Get all users
router.get("/", UserController.getAllUsers);

// Get a user by ID
router.get("/:userId", UserController.getUserById);

// Update a user
router.patch("/:userId", UserController.updateUser);

// Delete a user
router.delete("/:userId", UserController.deleteUser);

export default router;
