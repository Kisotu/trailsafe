import bcrypt from "bcryptjs";
import { query } from "../db.js";

const UserModel = {
  // Create a new user
  createUser: async (name, email, password) => {
    // Hash password before storing
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const sql = `
      INSERT INTO users (name, email, password, created_at, updated_at)
      VALUES (?, ?, ?, NOW(), NOW())
    `;

    const result = await query(sql, [name, email, hashedPassword]);

    // Return the created user (without password)
    const user = await UserModel.findUserById(result.insertId);
    return user;
  },

  // Find user by email
  findUserByEmail: async (email) => {
    const sql = "SELECT * FROM users WHERE email = ?";
    const results = await query(sql, [email]);
    return results.length > 0 ? results[0] : null;
  },

  // Find user by ID
  findUserById: async (id) => {
    const sql =
      "SELECT id, name, email, created_at, updated_at FROM users WHERE id = ?";
    const results = await query(sql, [id]);
    return results.length > 0 ? results[0] : null;
  },

  // Find user by ID with password (for authentication)
  findUserByIdWithPassword: async (id) => {
    const sql = "SELECT * FROM users WHERE id = ?";
    const results = await query(sql, [id]);
    return results.length > 0 ? results[0] : null;
  },

  // Verify password
  verifyPassword: async (plainPassword, hashedPassword) => {
    return await bcrypt.compare(plainPassword, hashedPassword);
  },

  // Get all users (admin use)
  getAllUsers: async () => {
    const sql =
      "SELECT id, name, email, created_at, updated_at FROM users ORDER BY created_at DESC";
    return await query(sql);
  },

  // Update user
  updateUser: async (id, updates) => {
    const allowedFields = ["name", "email"];
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (fields.length === 0) {
      return null; // Indicate no fields were updated
    }

    const sql = `UPDATE users SET ${fields.join(", ")}, updated_at = NOW() WHERE id = ?`;
    values.push(id);

    await query(sql, values);
    return await UserModel.findUserById(id);
  },

  // Delete user
  deleteUser: async (id) => {
    const sql = "DELETE FROM users WHERE id = ?";
    await query(sql, [id]);
    return { deleted: true };
  },
};

export default UserModel;
