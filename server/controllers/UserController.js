import UserModel from "../models/User.js";

const UserController = {
  // Get all users (without passwords)
  getAllUsers: async (req, res) => {
    try {
      const users = await UserModel.getAllUsers();
      res.json({
        status: "SUCCESS",
        data: users,
      });
    } catch (error) {
      console.error("Get all users error:", error);
      res.status(500).json({
        status: "FAILED",
        message: "Error fetching users",
      });
    }
  },

  // Get a user by ID
  getUserById: async (req, res) => {
    try {
      const userId = req.params.userId;

      if (!userId || isNaN(userId)) {
        return res.status(400).json({
          status: "FAILED",
          message: "Valid user ID is required",
        });
      }

      const user = await UserModel.findUserById(userId);

      if (!user) {
        return res.status(404).json({
          status: "FAILED",
          message: "User not found",
        });
      }

      res.json({
        status: "SUCCESS",
        data: user,
      });
    } catch (error) {
      console.error("Get user by ID error:", error);
      res.status(500).json({
        status: "FAILED",
        message: "Error fetching user",
      });
    }
  },

  // Update a user
  updateUser: async (req, res) => {
    try {
      const userId = req.params.userId;
      const updates = req.body;

      if (!userId || isNaN(userId)) {
        return res.status(400).json({
          status: "FAILED",
          message: "Valid user ID is required",
        });
      }

      // Check if user exists
      const existingUser = await UserModel.findUserById(userId);
      if (!existingUser) {
        return res.status(404).json({
          status: "FAILED",
          message: "User not found",
        });
      }

      // Users can only update their own profile (unless admin)
      // User ID from auth middleware
      const currentUserId = req.user?.id;

      if (currentUserId && parseInt(userId) !== currentUserId) {
        return res.status(403).json({
          status: "FAILED",
          message: "You can only update your own profile",
        });
      }

      const updatedUser = await UserModel.updateUser(userId, updates);

      if (!updatedUser) {
        return res.status(400).json({
          status: "FAILED",
          message: "No valid fields to update",
        });
      }

      res.json({
        status: "SUCCESS",
        message: "User updated successfully",
        data: updatedUser,
      });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({
        status: "FAILED",
        message: "Error updating user",
      });
    }
  },

  // Delete a user
  deleteUser: async (req, res) => {
    try {
      const userId = req.params.userId;

      if (!userId || isNaN(userId)) {
        return res.status(400).json({
          status: "FAILED",
          message: "Valid user ID is required",
        });
      }

      // Check if user exists
      const existingUser = await UserModel.findUserById(userId);
      if (!existingUser) {
        return res.status(404).json({
          status: "FAILED",
          message: "User not found",
        });
      }

      // Users can only delete their own account (unless admin)
      const currentUserId = req.user?.id;

      if (currentUserId && parseInt(userId) !== currentUserId) {
        return res.status(403).json({
          status: "FAILED",
          message: "You can only delete your own account",
        });
      }

      await UserModel.deleteUser(userId);

      res.json({
        status: "SUCCESS",
        message: "User deleted successfully",
      });
    } catch (error) {
      console.error("Delete user error:", error);
      res.status(500).json({
        status: "FAILED",
        message: "Error deleting user",
      });
    }
  },
};

export default UserController;
