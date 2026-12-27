const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

async function parseResponse(response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function clearStoredAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("userEmail");
  localStorage.removeItem("email");
}

export async function apiRequest(endpoint, options = {}) {
  const path = String(endpoint).replace(/^\/+/, "");
  const headers = new Headers(options.headers || {});
  const token = localStorage.getItem("token");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let { body } = options;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !isFormData) {
    headers.set("Content-Type", "application/json");
    if (typeof body !== "string") {
      body = JSON.stringify(body);
    }
  }

  const response = await fetch(`${API_BASE_URL}/${path}`, {
    ...options,
    headers,
    body,
  });
  const data = await parseResponse(response);

  if (response.status === 401) {
    clearStoredAuth();
    if (window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
    throw new Error("Your session has expired. Please sign in again.");
  }

  if (response.status === 403) {
    throw new Error("Access denied. You do not have permission for this action.");
  }

  if (!response.ok) {
    throw new Error(
      data?.message ||
        response.statusText ||
        `Request failed (HTTP ${response.status}).`,
    );
  }

  return data;
}
