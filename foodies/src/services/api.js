const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1"
).replace(/\/+$/, "");
const API_ORIGIN = new URL(API_BASE_URL).origin;

function getRequestUrl(endpoint) {
  const path = String(endpoint);

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  if (path.startsWith("/api/")) {
    return `${API_ORIGIN}${path}`;
  }

  return `${API_BASE_URL}/${path.replace(/^\/+/, "")}`;
}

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

export async function apiRequest(endpoint, options = {}) {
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

  const response = await fetch(getRequestUrl(endpoint), {
    ...options,
    headers,
    body,
  });
  if (response.status === 204) {
    return null;
  }

  const data = await parseResponse(response);

  if (response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("role");
    if (window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
    throw new Error("Your session has expired. Please sign in again.");
  }

  if (response.status === 403) {
    throw new Error("Access denied.");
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
