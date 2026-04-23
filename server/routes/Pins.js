import express from "express";
import PinController from "../controllers/PinController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Protected routes first (more specific paths before parameterized ones)
// Get pins created by the authenticated user
router.get("/user/mypins", authenticateToken, PinController.getMyPins);

// Public routes
// Get all pins
router.get("/", PinController.getAllPins);

// Get single pin by ID
router.get("/:id", PinController.getPin);

// Protected routes
// Create a new pin
router.post("/", authenticateToken, PinController.createPin);

// Update a pin (only the owner can update)
router.put("/:id", authenticateToken, PinController.editPin);

// Delete a pin (only the owner can delete)
router.delete("/:id", authenticateToken, PinController.deletePin);

export default router;
