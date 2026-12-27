import { apiRequest } from "../../../services/api.js";

const VALID_ROLES = new Set(["USER", "RESTAURANT"]);

function normalizeRole(value) {
  const role = String(value || "")
    .toUpperCase()
    .replace(/^ROLE_/, "");
  return VALID_ROLES.has(role) ? role : null;
}

function getTokenRole(token) {
  try {
    const encodedPayload = token.split(".")[1];
    if (!encodedPayload) return null;

    const base64 = encodedPayload.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")));
    const claims = payload.role ?? payload.roles ?? payload.authorities;
    const values = Array.isArray(claims) ? claims : [claims];
    for (const claim of values) {
      const role = normalizeRole(
        typeof claim === "object" ? claim.authority : claim,
      );
      if (role) return role;
    }
  } catch {
    return null;
  }
  return null;
}

export const authService = {
  forgotPassword(email) {
    return apiRequest("/auth/forgot-password", {
      method: "POST",
      body: { email },
    });
  },

  resetPassword({ email, token, newPassword }) {
    return apiRequest("/auth/reset-password", {
      method: "POST",
      body: { email, token, newPassword },
    });
  },

  async login(email, password) {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password },
    });

    if (!data?.token) {
      throw new Error("Login response did not include an authentication token.");
    }

    const role =
      normalizeRole(data.role ?? data.user?.role) ??
      getTokenRole(data.token);
    const accountEmail = data.email || email;

    localStorage.setItem("token", data.token);
    localStorage.setItem("userEmail", accountEmail);
    if (role) {
      localStorage.setItem("role", role);
    } else {
      localStorage.removeItem("role");
    }

    return { ...data, email: accountEmail, role };
  },

  register(userData) {
    const { name, email, contact, role, password } = userData;
    const contactNumber = Number(contact);
    if (!Number.isSafeInteger(contactNumber) || contactNumber <= 0) {
      throw new Error("Enter a valid contact number.");
    }
    const accountRole = normalizeRole(role);
    if (!accountRole) {
      throw new Error("Select a valid account type.");
    }

    return apiRequest("/auth/register", {
      method: "POST",
      body: {
        name,
        email,
        contact: contactNumber,
        role: accountRole,
        password,
      },
    });
  },

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("role");
  },

  getToken() {
    return localStorage.getItem("token");
  },

  getUserEmail() {
    return localStorage.getItem("userEmail");
  },

  getRole() {
    return localStorage.getItem("role");
  },

  setRole(role) {
    const normalizedRole = normalizeRole(role);
    if (normalizedRole) {
      localStorage.setItem("role", normalizedRole);
    } else {
      localStorage.removeItem("role");
    }
  },

  isAuthenticated() {
    return Boolean(localStorage.getItem("token"));
  },
};
