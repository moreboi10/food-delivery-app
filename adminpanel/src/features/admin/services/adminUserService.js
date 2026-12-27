import { apiRequest } from "../../../services/api";

export const adminUserService = {
  getCurrentUser() {
    return apiRequest("/users/me");
  },

  updateCurrentUser(payload) {
    return apiRequest("/users/me", {
      method: "PUT",
      body: payload,
    });
  },

  deleteCurrentUser() {
    return apiRequest("/users/me", {
      method: "DELETE",
    });
  },

  getAllUsers() {
    return apiRequest("/users");
  },
};
