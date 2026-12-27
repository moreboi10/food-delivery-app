import { apiRequest } from "./api.js";
import { calculateCartTotals, getCartItemCount } from "../utils/cartUtils.js";

const CART_ENDPOINT = "/cart";

function getFoodId(food) {
  return food?.id ?? food?.foodId;
}

function normalizeCartResponse(cart) {
  if (!cart || !Array.isArray(cart.items)) {
    throw new Error("The cart API returned an unexpected response.");
  }

  return {
    ...cart,
    items: cart.items.map((item) => {
      const foodId = getFoodId(item);
      if (foodId === undefined || foodId === null) {
        throw new Error("The cart API returned an item without a food ID.");
      }
      return { ...item, id: foodId };
    }),
  };
}

function validateQuantity(quantity, allowZero = false) {
  const minimum = allowZero ? 0 : 1;
  if (!Number.isInteger(quantity) || quantity < minimum) {
    throw new Error(
      `Cart quantity must be an integer of at least ${minimum}.`,
    );
  }
}

export const getCart = async () =>
  normalizeCartResponse(await apiRequest(CART_ENDPOINT));

export const addToCart = async (foodId, quantity = 1) => {
  if (foodId === undefined || foodId === null || String(foodId).trim() === "") {
    throw new Error("Food item is missing an ID.");
  }
  validateQuantity(quantity);
  return normalizeCartResponse(
    await apiRequest(CART_ENDPOINT, {
      method: "POST",
      body: { foodId: String(foodId), quantity },
    }),
  );
};

export const updateQuantity = async (foodId, quantity) => {
  if (foodId === undefined || foodId === null || String(foodId).trim() === "") {
    throw new Error("Food item is missing an ID.");
  }
  validateQuantity(quantity, true);
  return normalizeCartResponse(
    await apiRequest(`${CART_ENDPOINT}/${encodeURIComponent(foodId)}`, {
      method: "PUT",
      body: { quantity },
    }),
  );
};

export const removeFromCart = async (foodId) => {
  if (foodId === undefined || foodId === null || String(foodId).trim() === "") {
    throw new Error("Food item is missing an ID.");
  }
  return normalizeCartResponse(
    await apiRequest(`${CART_ENDPOINT}/${encodeURIComponent(foodId)}`, {
      method: "DELETE",
    }),
  );
};

export const clearCart = async () =>
  normalizeCartResponse(
    await apiRequest(CART_ENDPOINT, {
      method: "DELETE",
    }),
  );

export function addCartItem(items, food, quantity = 1) {
  const foodId = getFoodId(food);
  if (foodId === undefined || foodId === null) {
    throw new Error("Food item is missing an ID.");
  }
  validateQuantity(quantity);

  const existingItem = items.find(
    (item) => String(getFoodId(item)) === String(foodId),
  );
  if (existingItem) {
    return items.map((item) =>
      String(getFoodId(item)) === String(foodId)
        ? { ...item, quantity: item.quantity + quantity }
        : item,
    );
  }

  return [...items, { ...food, id: foodId, foodId, quantity }];
}

export function updateCartItemQuantity(items, foodId, quantity) {
  validateQuantity(quantity, true);
  if (quantity === 0) {
    return removeCartItem(items, foodId);
  }

  return items.map((item) =>
    String(getFoodId(item)) === String(foodId)
      ? { ...item, quantity }
      : item,
  );
}

export function removeCartItem(items, foodId) {
  return items.filter(
    (item) => String(getFoodId(item)) !== String(foodId),
  );
}

export function getCartSummary(items) {
  return {
    ...calculateCartTotals(items),
    totalItems: getCartItemCount(items),
  };
}
