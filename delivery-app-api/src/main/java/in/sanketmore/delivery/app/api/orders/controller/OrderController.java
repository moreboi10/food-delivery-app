package in.sanketmore.delivery.app.api.orders.controller;

import in.sanketmore.delivery.app.api.orders.dto.OrderRequest;
import in.sanketmore.delivery.app.api.orders.dto.OrderResponse;
import in.sanketmore.delivery.app.api.orders.dto.PaymentVerificationRequest;
import in.sanketmore.delivery.app.api.orders.entity.OrderStatus;
import in.sanketmore.delivery.app.api.orders.service.OrderService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
@Tag(name = "Order API's")
public class OrderController {

    private final OrderService orderService;

    @PostMapping({"", "/create"})
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse createOrder(@Valid @RequestBody OrderRequest orderRequest) {
        return orderService.createOrder(orderRequest);
    }

    @PostMapping("/verify")
    public OrderResponse verifyPayment(
            @Valid @RequestBody PaymentVerificationRequest request) {
        return orderService.verifyPayment(request);
    }

    @GetMapping
    public List<OrderResponse> getUserOrders() {
        return orderService.getUserOrders();
    }

    @GetMapping("/restaurant/{restaurantId}")
    public List<OrderResponse> getRestaurantOrders(
            @PathVariable String restaurantId) {
        return orderService.getRestaurantOrders(restaurantId);
    }

    @GetMapping("/all")
    public List<OrderResponse> getOrdersOfAllUsers() {
        return orderService.getOrdersOfAllUsers();
    }

    @PatchMapping("/status/{orderId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updateOrderStatus(
            @PathVariable String orderId,
            @RequestParam OrderStatus status) {
        orderService.updateOrderStatus(orderId, status);
    }

    @DeleteMapping("/{orderId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteOrder(@PathVariable String orderId) {
        orderService.removeOrder(orderId);
    }
}
