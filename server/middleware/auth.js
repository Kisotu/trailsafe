import jwt from "jsonwebtoken";
import UserModel from "../models/User.js";

// JWT Secret from environment variables - MUST be set in production
const JWT_SECRET = process.env.JWT_SECRET;

// Validate JWT secret is configured
if (!JWT_SECRET) {
  console.error("FATAL ERROR: JWT_SECRET environment variable is not set.");
  console.error("Please set JWT_SECRET in your .env file with a strong random string.");
  process.exit(1);
}

// Generate JWT token
export const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: "7d" } // Token expires in 7 days
  );
};

// Verify JWT token
export const verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET);
};

// Middleware to authenticate JWT token
export const authenticateToken = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        status: "FAILED",
        message: "Access denied. No token provided.",
      });
    }

    // Verify token
    const decoded = verifyToken(token);

    // Check if user still exists in database
    const user = await UserModel.findUserById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        status: "FAILED",
        message: "User not found. Token may be invalid.",
      });
    }

    // Attach user info to request object
    req.user = {
      id: decoded.userId,
      email: decoded.email,
      name: decoded.name,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        status: "FAILED",
        message: "Token expired. Please login again.",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        status: "FAILED",
        message: "Invalid token.",
      });
    }

    console.error("Auth middleware error:", error);
    return res.status(500).json({
      status: "FAILED",
      message: "Internal server error during authentication.",
    });
  }
};

// Optional: Middleware to check if authenticated but not required
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (token) {
      const decoded = verifyToken(token);
      req.user = {
        id: decoded.userId,
        email: decoded.email,
        name: decoded.name,
      };
    }

    next();
  } catch (error) {
    // If token is invalid, continue without user
    next();
  }
};

export default authenticateToken;
