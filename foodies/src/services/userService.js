import { apiRequest } from "./api.js";

export const getCurrentUser = () => apiRequest("/users/me");

export const updateCurrentUser = (payload) =>
  apiRequest("/users/me", {
    method: "PUT",
    body: payload,
  });

export const deleteCurrentUser = () =>
  apiRequest("/users/me", {
    method: "DELETE",
  });
