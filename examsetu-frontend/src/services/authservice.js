
const API_URL = `${import.meta.env.VITE_API_URL}/api/auth`;

// Extract readable error messages
async function getErrorMessage(response, fallback) {
  const text = await response.text();

  try {
    const result = JSON.parse(text);

    return (
      result.message ||
      result.detail ||
      result.title ||
      (result.status === 409
        ? "User already exists. Please log in."
        : result.status === 404
        ? "User not registered. Please register first."
        : result.status === 401
        ? "Incorrect password. Please try again."
        : fallback)
    );
  } catch {
    return text || fallback;
  }
}

// Register user
export async function registerUser(userData) {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, "Registration failed")
    );
  }

  return response.text();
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

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, "Login failed")
    );
  }

  const result = await response.json();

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
