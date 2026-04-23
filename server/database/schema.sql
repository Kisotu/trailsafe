-- TrailSafe MySQL Database Schema
-- Database: trail_db
-- Run: mysql -u root -p < schema.sql

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS trail_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE trail_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Pins table
-- Note: Using DECIMAL for coordinates for precision
CREATE TABLE IF NOT EXISTS pins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    description TEXT NOT NULL,
    color VARCHAR(7) NOT NULL DEFAULT '#000000',
    added_by INT NOT NULL,
    longitude DECIMAL(10, 8) NOT NULL,
    latitude DECIMAL(11, 8) NOT NULL,
    difficulty ENUM('Easy', 'Moderate', 'Difficult') NOT NULL,
    length DECIMAL(10, 2) NOT NULL,
    time DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (added_by) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Create index on added_by for faster queries
CREATE INDEX idx_pins_added_by ON pins(added_by);

-- Create index on coordinates for geospatial queries (if needed later)
CREATE INDEX idx_pins_location ON pins(longitude, latitude);
