import { apiRequest } from "./api.js";

const ORDERS_ENDPOINT = "/orders";

function toOrderPayload(orderRequest) {
  return {
    restaurantId: orderRequest.restaurantId,
    userAddress: orderRequest.userAddress,
    phoneNumber: orderRequest.phoneNumber,
    email: orderRequest.email,
    orderedItems: orderRequest.orderedItems.map(
      ({ foodId, name, price, category, description, imageUrl, quantity }) => ({
        foodId,
        name,
        price,
        category,
        description,
        imageUrl,
        quantity,
      }),
    ),
    amount: orderRequest.amount,
  };
}

export const createOrder = (orderRequest) =>
  apiRequest(ORDERS_ENDPOINT, {
    method: "POST",
    body: toOrderPayload(orderRequest),
  });

export const createOrderWithPayment = (orderRequest) =>
  apiRequest(`${ORDERS_ENDPOINT}/create`, {
    method: "POST",
    body: toOrderPayload(orderRequest),
  });

export const verifyPayment = (paymentData) =>
  apiRequest(`${ORDERS_ENDPOINT}/verify`, {
    method: "POST",
    body: paymentData,
  });

export const getUserOrders = () => apiRequest(ORDERS_ENDPOINT);

export const getAllOrders = () => apiRequest(`${ORDERS_ENDPOINT}/all`);

export const getRestaurantOrders = (restaurantId) =>
  restaurantId
    ? apiRequest(
        `${ORDERS_ENDPOINT}/restaurant/${encodeURIComponent(restaurantId)}`,
      )
    : getAllOrders();

export const updateOrderStatus = (orderId, status) =>
  apiRequest(
    `${ORDERS_ENDPOINT}/status/${encodeURIComponent(orderId)}?status=${encodeURIComponent(status)}`,
    {
      method: "PATCH",
    },
  );

export const deleteOrder = (orderId) =>
  apiRequest(`${ORDERS_ENDPOINT}/${encodeURIComponent(orderId)}`, {
    method: "DELETE",
  });
