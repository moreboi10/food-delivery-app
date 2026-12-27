import { apiRequest } from "./api.js";

const FOODS_ENDPOINT = "/foods";

export const getAllFoods = () => apiRequest(FOODS_ENDPOINT);

export const getFoodById = (id) =>
  apiRequest(`${FOODS_ENDPOINT}/${encodeURIComponent(id)}`);

export const addFood = (foodRequest, imageFile) => {
  if (!imageFile) {
    throw new Error("Choose an image for this dish.");
  }

  const formData = new FormData();
  formData.append(
    "food",
    JSON.stringify({
      restaurantId: foodRequest.restaurantId,
      name: foodRequest.name,
      description: foodRequest.description,
      price: Number(foodRequest.price),
      category: foodRequest.category,
    }),
  );
  formData.append("file", imageFile);

  return apiRequest(FOODS_ENDPOINT, {
    method: "POST",
    body: formData,
  });
};

export const deleteFood = (id) =>
  apiRequest(`${FOODS_ENDPOINT}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
