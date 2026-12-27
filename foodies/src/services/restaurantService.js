import { apiRequest } from "./api.js";

export const getAllRestaurants = () => apiRequest("/restaurants");

export const createRestaurant = (restaurantRequest) =>
  apiRequest("/restaurants", {
    method: "POST",
    body: {
      ...restaurantRequest,
      contact: Number(restaurantRequest.contact),
    },
  });

export const getMyRestaurant = (restaurantId) =>
  apiRequest(`/restaurants/my/${encodeURIComponent(restaurantId)}`);

export const updateRestaurant = (restaurantId, payload) =>
  apiRequest(`/restaurants/${encodeURIComponent(restaurantId)}`, {
    method: "PUT",
    body: payload,
  });

export const changeRestaurantStatus = (restaurantId, status) =>
  apiRequest(
    `/restaurants/${encodeURIComponent(restaurantId)}/status?status=${encodeURIComponent(status)}`,
    { method: "PATCH" },
  );

export const addRestaurant = createRestaurant;
