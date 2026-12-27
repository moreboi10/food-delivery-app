import { apiRequest } from "../../../services/api";

export const adminRestaurantService = {
  getAllRestaurants() {
    return apiRequest("/restaurants");
  },

  addRestaurant(payload) {
    return apiRequest("/restaurants", {
      method: "POST",
      body: payload,
    });
  },

  updateRestaurant(restaurantId, payload) {
    return apiRequest(`/restaurants/${encodeURIComponent(restaurantId)}`, {
      method: "PUT",
      body: payload,
    });
  },

  deleteRestaurant(restaurantId) {
    return apiRequest(`/restaurants/${encodeURIComponent(restaurantId)}`, {
      method: "DELETE",
    });
  },

  changeRestaurantStatus(restaurantId, status) {
    const query = new URLSearchParams({ status }).toString();
    return apiRequest(
      `/restaurants/${encodeURIComponent(restaurantId)}/status?${query}`,
      { method: "PATCH" },
    );
  },
};
