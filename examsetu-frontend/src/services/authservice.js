
const API_URL = `${import.meta.env.VITE_API_URL}/api/auth`;

// Register user
export async function registerUser(userData) {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const result = await response.text();

  if (!response.ok) {
    throw new Error(result || "Registration failed");
  }

  return result;
}

// Login user
export async function loginUser(loginData) {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(loginData),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Login failed");
  }

  // Store JWT token after successful login
  localStorage.setItem("token", result.token);

  return result;
}

// Get stored JWT token
export function getToken() {
  return localStorage.getItem("token");
}

// Make authenticated API requests
export async function authenticatedFetch(url, options = {}) {
  const token = getToken();

  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });

  return response;
}

// Logout user
export function logoutUser() {
  localStorage.removeItem("token");
}

