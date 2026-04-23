import { API_URL } from "./config/api";

// Get auth token from localStorage
const getToken = () => localStorage.getItem("token");

// Helper to get auth headers
const getAuthHeaders = () => {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "",
  };
};

// Authentication API
export const login = async (email, password) => {
  const response = await fetch(`${API_URL}/auth/signin`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });
  return response.json();
};

export const register = async (name, email, password) => {
  const response = await fetch(`${API_URL}/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, email, password }),
  });
  return response.json();
};

export const getCurrentUser = async () => {
  const response = await fetch(`${API_URL}/auth/me`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const logout = () => {
  localStorage.removeItem("token");
};

// Pins API
export const createPin = async (pinData) => {
  const response = await fetch(`${API_URL}/pins`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(pinData),
  });
  if (!response.ok) {
    throw new Error("Failed to create pin");
  }
  return response.json();
};

export const fetchPins = async () => {
  const response = await fetch(`${API_URL}/pins`, {
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) {
    throw new Error("Failed to fetch pins");
  }
  return response.json();
};

export const fetchMyPins = async () => {
  const response = await fetch(`${API_URL}/pins/user/mypins`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error("Failed to fetch your pins");
  }
  return response.json();
};

export const updatePin = async (pinId, pinData) => {
  const response = await fetch(`${API_URL}/pins/${pinId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(pinData),
  });
  if (!response.ok) {
    throw new Error("Failed to update pin");
  }
  return response.json();
};

export const deletePin = async (pinId) => {
  const response = await fetch(`${API_URL}/pins/${pinId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error("Failed to delete pin");
  }
  return response.json();
};

// Default export with all functions
export default {
  login,
  register,
  getCurrentUser,
  logout,
  createPin,
  fetchPins,
  fetchMyPins,
  updatePin,
  deletePin,
};
