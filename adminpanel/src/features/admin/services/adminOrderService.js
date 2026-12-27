import { apiRequest } from "../../../services/api";

export const adminOrderService = {
  getAllOrders() {
    return apiRequest("/orders/all");
  },
};
