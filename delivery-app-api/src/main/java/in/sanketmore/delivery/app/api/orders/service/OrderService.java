package in.sanketmore.delivery.app.api.orders.service;

import in.sanketmore.delivery.app.api.orders.dto.OrderRequest;
import in.sanketmore.delivery.app.api.orders.dto.OrderResponse;
import in.sanketmore.delivery.app.api.orders.dto.PaymentVerificationRequest;
import in.sanketmore.delivery.app.api.orders.entity.OrderStatus;

import java.util.List;

public interface OrderService {
    OrderResponse createOrder(OrderRequest orderRequest);

    OrderResponse verifyPayment(PaymentVerificationRequest request);

    List<OrderResponse> getUserOrders();

    List<OrderResponse> getRestaurantOrders(String restaurantId);

    List<OrderResponse> getOrdersOfAllUsers();

    void removeOrder(String orderId);

    void updateOrderStatus(String orderId, OrderStatus status);
}
