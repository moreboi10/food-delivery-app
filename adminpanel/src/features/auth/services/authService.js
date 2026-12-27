import { apiRequest } from "../../../services/api";

export const authService = {
  async login(email, password) {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password },
    });

    if (!data?.token) {
      throw new Error("Login response did not include an authentication token.");
    }

    localStorage.setItem("token", data.token);
    if (data.email) {
      localStorage.setItem("userEmail", data.email);
    }
    localStorage.removeItem("email");

    return data;
  },

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("email");
  },

  getToken() {
    return localStorage.getItem("token");
  },

  getUserEmail() {
    return localStorage.getItem("userEmail") || localStorage.getItem("email");
  },

  isAuthenticated() {
    return Boolean(localStorage.getItem("token"));
  },
};