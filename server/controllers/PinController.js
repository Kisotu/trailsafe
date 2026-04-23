import PinModel from "../models/Pin.js";

const PinController = {
  // Create pin
  createPin: async (req, res) => {
    try {
      const { description, color, location, difficulty, length, time } =
        req.body;
      const userId = req.user.id; // From auth middleware

      // Validate required fields
      if (
        !description ||
        !color ||
        !location ||
        !difficulty ||
        length === undefined ||
        time === undefined
      ) {
        return res.status(400).json({
          status: "FAILED",
          message: "Missing required fields",
        });
      }

      // Validate numeric fields are positive
      if (typeof length !== 'number' || length <= 0) {
        return res.status(400).json({
          status: "FAILED",
          message: "Length must be a positive number",
        });
      }

      if (typeof time !== 'number' || time <= 0) {
        return res.status(400).json({
          status: "FAILED",
          message: "Time must be a positive number",
        });
      }

      // Parse location string "latitude,longitude"
      if (typeof location !== "string") {
        return res.status(400).json({
          status: "FAILED",
          message:
            "Location must be a string in the format of 'latitude,longitude'",
        });
      }

      const locationParts = location.split(",");
      if (locationParts.length !== 2) {
        return res.status(400).json({
          status: "FAILED",
          message: "Location must be in the format of 'latitude,longitude'",
        });
      }

      const latitude = parseFloat(locationParts[0]);
      const longitude = parseFloat(locationParts[1]);

      if (isNaN(latitude) || isNaN(longitude)) {
        return res.status(400).json({
          status: "FAILED",
          message: "Latitude and longitude must be numbers",
        });
      }

      // Create pin data
      const pinData = {
        description,
        color,
        addedBy: userId,
        longitude,
        latitude,
        difficulty,
        length,
        time,
      };

      const newPin = await PinModel.createPin(pinData);

      res.status(201).json({
        status: "SUCCESS",
        message: "Pin created successfully",
        data: newPin,
      });
    } catch (err) {
      console.error("Create pin error:", err);
      res.status(500).json({
        status: "FAILED",
        message: "Error creating pin",
      });
    }
  },

  // Get all pins
  getAllPins: async (req, res) => {
    try {
      const pins = await PinModel.getAllPins();

      res.json({
        status: "SUCCESS",
        data: pins,
      });
    } catch (err) {
      console.error("Get all pins error:", err);
      res.status(500).json({
        status: "FAILED",
        message: "Error fetching pins",
      });
    }
  },

  // Get single pin
  getPin: async (req, res) => {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          status: "FAILED",
          message: "Pin ID is required",
        });
      }

      const pin = await PinModel.getPinById(id);

      if (!pin) {
        return res.status(404).json({
          status: "FAILED",
          message: "Pin not found",
        });
      }

      res.json({
        status: "SUCCESS",
        data: pin,
      });
    } catch (err) {
      console.error("Get pin error:", err);
      res.status(500).json({
        status: "FAILED",
        message: "Error fetching pin",
      });
    }
  },

  // Get pins by current user
  getMyPins: async (req, res) => {
    try {
      const userId = req.user.id;

      const pins = await PinModel.getPinsByUser(userId);

      res.json({
        status: "SUCCESS",
        data: pins,
      });
    } catch (err) {
      console.error("Get my pins error:", err);
      res.status(500).json({
        status: "FAILED",
        message: "Error fetching your pins",
      });
    }
  },

  // Edit pin
  editPin: async (req, res) => {
    try {
      const { id } = req.params;
      const { description, color, location, difficulty, length, time } =
        req.body;
      const userId = req.user.id;

      if (!id) {
        return res.status(400).json({
          status: "FAILED",
          message: "Pin ID is required",
        });
      }

      // Check if pin exists
      const existingPin = await PinModel.getPinById(id);
      if (!existingPin) {
        return res.status(404).json({
          status: "FAILED",
          message: "Pin not found",
        });
      }

      // Check ownership
      const isOwner = await PinModel.isPinOwner(id, userId);
      if (!isOwner) {
        return res.status(403).json({
          status: "FAILED",
          message: "You don't have permission to edit this pin",
        });
      }

      // Build update data
      const updateData = {};

      // Parse and validate location if provided
      if (location) {
        if (typeof location !== "string") {
          return res.status(400).json({
            status: "FAILED",
            message:
              "Location must be a string in the format of 'latitude,longitude'",
          });
        }

        const locationParts = location.split(",");
        if (locationParts.length !== 2) {
          return res.status(400).json({
            status: "FAILED",
            message: "Location must be in the format of 'latitude,longitude'",
          });
        }

        const latitude = parseFloat(locationParts[0]);
        const longitude = parseFloat(locationParts[1]);

        if (isNaN(latitude) || isNaN(longitude)) {
          return res.status(400).json({
            status: "FAILED",
            message: "Latitude and longitude must be numbers",
          });
        }

        updateData.latitude = latitude;
        updateData.longitude = longitude;
      }

      // Add other fields if provided
      if (description !== undefined) updateData.description = description;
      if (color !== undefined) updateData.color = color;
      if (difficulty !== undefined) updateData.difficulty = difficulty;
      
      // Validate numeric fields if provided
      if (length !== undefined) {
        if (typeof length !== 'number' || length <= 0) {
          return res.status(400).json({
            status: "FAILED",
            message: "Length must be a positive number",
          });
        }
        updateData.length = length;
      }
      
      if (time !== undefined) {
        if (typeof time !== 'number' || time <= 0) {
          return res.status(400).json({
            status: "FAILED",
            message: "Time must be a positive number",
          });
        }
        updateData.time = time;
      }

      // Update pin
      const updatedPin = await PinModel.updatePin(id, updateData);

      res.json({
        status: "SUCCESS",
        message: "Pin updated successfully",
        data: updatedPin,
      });
    } catch (err) {
      console.error("Edit pin error:", err);
      res.status(500).json({
        status: "FAILED",
        message: "Error updating pin",
      });
    }
  },

  // Delete pin
  deletePin: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      if (!id) {
        return res.status(400).json({
          status: "FAILED",
          message: "Pin ID is required",
        });
      }

      // Check if pin exists
      const existingPin = await PinModel.getPinById(id);
      if (!existingPin) {
        return res.status(404).json({
          status: "FAILED",
          message: "Pin not found",
        });
      }

      // Check ownership
      const isOwner = await PinModel.isPinOwner(id, userId);
      if (!isOwner) {
        return res.status(403).json({
          status: "FAILED",
          message: "You don't have permission to delete this pin",
        });
      }

      await PinModel.deletePin(id);

      res.json({
        status: "SUCCESS",
        message: "Pin deleted successfully",
      });
    } catch (err) {
      console.error("Delete pin error:", err);
      res.status(500).json({
        status: "FAILED",
        message: "Error deleting pin",
      });
    }
  },
};

export default PinController;
