import { query } from "../db.js";

const PinModel = {
  // Create a new pin
  createPin: async (pinData) => {
    const {
      description,
      color,
      addedBy,
      longitude,
      latitude,
      difficulty,
      length,
      time,
    } = pinData;

    const sql = `
      INSERT INTO pins (description, color, added_by, longitude, latitude, difficulty, length, time, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;

    const result = await query(sql, [
      description,
      color || "#000000",
      addedBy,
      longitude,
      latitude,
      difficulty,
      length,
      time,
    ]);

    // Return the created pin
    return await PinModel.getPinById(result.insertId);
  },

  // Get all pins
  getAllPins: async () => {
    const sql = `
      SELECT p.*, u.name as user_name, u.email as user_email
      FROM pins p
      JOIN users u ON p.added_by = u.id
      ORDER BY p.created_at DESC
    `;
    return await query(sql);
  },

  // Get pin by ID
  getPinById: async (id) => {
    const sql = `
      SELECT p.*, u.name as user_name, u.email as user_email
      FROM pins p
      JOIN users u ON p.added_by = u.id
      WHERE p.id = ?
    `;
    const results = await query(sql, [id]);
    return results.length > 0 ? results[0] : null;
  },

  // Get pins by user ID
  getPinsByUser: async (userId) => {
    const sql = `
      SELECT p.*, u.name as user_name, u.email as user_email
      FROM pins p
      JOIN users u ON p.added_by = u.id
      WHERE p.added_by = ?
      ORDER BY p.created_at DESC
    `;
    return await query(sql, [userId]);
  },

  // Update pin
  updatePin: async (id, pinData) => {
    // Build dynamic update query based on provided fields
    const allowedFields = ['description', 'color', 'longitude', 'latitude', 'difficulty', 'length', 'time'];
    const updates = [];
    const values = [];

    for (const [key, value] of Object.entries(pinData)) {
      if (allowedFields.includes(key) && value !== undefined) {
        updates.push(`${key} = ?`);
        values.push(value);
      }
    }

    // Always update the updated_at timestamp
    updates.push("updated_at = NOW()");

    if (updates.length === 0) {
      throw new Error("No valid fields to update");
    }

    const sql = `UPDATE pins SET ${updates.join(", ")} WHERE id = ?`;
    values.push(id);

    await query(sql, values);

    return await PinModel.getPinById(id);
  },

  // Delete pin
  deletePin: async (id) => {
    const sql = "DELETE FROM pins WHERE id = ?";
    await query(sql, [id]);
    return { deleted: true, id };
  },

  // Check if pin belongs to user
  isPinOwner: async (pinId, userId) => {
    const sql = "SELECT added_by FROM pins WHERE id = ?";
    const results = await query(sql, [pinId]);
    return results.length > 0 && results[0].added_by === userId;
  },

  // Get pin count for user
  getPinCountByUser: async (userId) => {
    const sql = "SELECT COUNT(*) as count FROM pins WHERE added_by = ?";
    const results = await query(sql, [userId]);
    return results[0].count;
  },

  // Get total pins count
  getTotalPinsCount: async () => {
    const sql = "SELECT COUNT(*) as count FROM pins";
    const results = await query(sql);
    return results[0].count;
  },

  // Get pins by difficulty
  getPinsByDifficulty: async (difficulty) => {
    const sql = `
      SELECT p.*, u.name as user_name, u.email as user_email
      FROM pins p
      JOIN users u ON p.added_by = u.id
      WHERE p.difficulty = ?
      ORDER BY p.created_at DESC
    `;
    return await query(sql, [difficulty]);
  },

  // Get pins count by difficulty and user
  getPinsCountByDifficultyAndUser: async (difficulty, userId) => {
    const sql =
      "SELECT COUNT(*) as count FROM pins WHERE difficulty = ? AND added_by = ?";
    const results = await query(sql, [difficulty, userId]);
    return results[0].count;
  },
};

export default PinModel;
