package in.sanketmore.delivery.app.api.orders.service;

import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import in.sanketmore.delivery.app.api.cart.service.CartService;
import in.sanketmore.delivery.app.api.orders.dto.OrderRequest;
import in.sanketmore.delivery.app.api.orders.dto.OrderResponse;
import in.sanketmore.delivery.app.api.orders.dto.PaymentVerificationRequest;
import in.sanketmore.delivery.app.api.orders.entity.Order;
import in.sanketmore.delivery.app.api.orders.entity.OrderStatus;
import in.sanketmore.delivery.app.api.orders.repository.OrderRepository;
import in.sanketmore.delivery.app.api.restaurant.Repository.RestaurantRepository;
import in.sanketmore.delivery.app.api.restaurant.entity.Restaurant;
import in.sanketmore.delivery.app.api.user.dto.UserResponse;
import in.sanketmore.delivery.app.api.user.entity.Roles;
import in.sanketmore.delivery.app.api.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderServiceImpl.class);

    private final UserService userService;
    private final OrderRepository orderRepository;
    private final RestaurantRepository restaurantRepository;
    private final CartService cartService;
    private final RazorpayClient razorpayClient;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    @Override
    public OrderResponse createOrder(OrderRequest request) {
        UserResponse user = userService.getCurrentUser();
        requireRestaurant(request.getRestaurantId());

        JSONObject razorpayRequest = new JSONObject();
        razorpayRequest.put("amount", Math.round(request.getAmount() * 100));
        razorpayRequest.put("currency", "INR");

        final String razorpayOrderId;
        try {
            razorpayOrderId = razorpayClient.orders.create(razorpayRequest).get("id");
        } catch (RazorpayException exception) {
            log.error(
                    "Razorpay order creation failed; verify the configured credentials and API connectivity.",
                    exception);
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Unable to create Razorpay order", exception);
        }

        Order order = Order.builder()
                .userId(user.getId())
                .restaurantId(request.getRestaurantId())
                .userAddress(request.getUserAddress())
                .phoneNumber(request.getPhoneNumber())
                .email(request.getEmail())
                .orderedItems(request.getOrderedItems())
                .amount(request.getAmount())
                .orderStatus(OrderStatus.NOT_ACCEPTED)
                .paymentStatus("PENDING")
                .razorpayOrderId(razorpayOrderId)
                .build();

        return toResponse(orderRepository.save(order));
    }

    @Override
    public OrderResponse verifyPayment(PaymentVerificationRequest request) {
        Order order = orderRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));
        UserResponse user = userService.getCurrentUser();
        if (!user.getId().equals(order.getUserId())) {
            throw new AccessDeniedException("You cannot verify this order's payment");
        }

        JSONObject signatureAttributes = new JSONObject();
        signatureAttributes.put("razorpay_order_id", request.getRazorpayOrderId());
        signatureAttributes.put("razorpay_payment_id", request.getRazorpayPaymentId());
        signatureAttributes.put("razorpay_signature", request.getRazorpaySignature());
        try {
            if (!Utils.verifyPaymentSignature(signatureAttributes, razorpayKeySecret)) {
                failPayment(order);
            }
        } catch (RazorpayException exception) {
            order.setPaymentStatus("FAILED");
            orderRepository.save(order);
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid payment signature", exception);
        }

        order.setPaymentStatus("PAID");
        order.setRazorpayPaymentId(request.getRazorpayPaymentId());
        order.setRazorpaySignature(request.getRazorpaySignature());
        Order savedOrder = orderRepository.save(order);
        cartService.clearCart();
        return toResponse(savedOrder);
    }

    private void failPayment(Order order) {
        order.setPaymentStatus("FAILED");
        orderRepository.save(order);
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid payment signature");
    }

    @Override
    public List<OrderResponse> getUserOrders() {
        String userId = userService.getCurrentUser().getId();
        return orderRepository.findByUserId(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<OrderResponse> getRestaurantOrders(String restaurantId) {
        UserResponse user = userService.getCurrentUser();
        Restaurant restaurant = requireRestaurant(restaurantId);
        if (user.getRole() != Roles.ADMIN
                && !user.getId().equals(restaurant.getOwnerId())) {
            throw new AccessDeniedException("You cannot view this restaurant's orders");
        }

        return orderRepository.findByRestaurantId(restaurantId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<OrderResponse> getOrdersOfAllUsers() {
        UserResponse user = userService.getCurrentUser();
        if (user.getRole() == Roles.RESTAURANT) {
            Restaurant restaurant = restaurantRepository.findByOwnerId(user.getId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Restaurant not found"));
            return orderRepository.findByRestaurantId(restaurant.getRestaurantId()).stream()
                    .map(this::toResponse)
                    .collect(Collectors.toList());
        }
        if (user.getRole() != Roles.ADMIN) {
            throw new AccessDeniedException("You cannot view all orders");
        }
        return orderRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public void removeOrder(String orderId) {
        Order order = findOrder(orderId);
        UserResponse user = userService.getCurrentUser();
        if (user.getRole() == Roles.USER) {
            if (!user.getId().equals(order.getUserId())) {
                throw new AccessDeniedException("You cannot cancel this order");
            }
        } else if (user.getRole() == Roles.RESTAURANT) {
            Restaurant restaurant = requireRestaurant(order.getRestaurantId());
            if (!user.getId().equals(restaurant.getOwnerId())) {
                throw new AccessDeniedException("You cannot reject this order");
            }
        } else if (user.getRole() != Roles.ADMIN) {
            throw new AccessDeniedException("You cannot cancel this order");
        }
        orderRepository.delete(order);
    }

    @Override
    public void updateOrderStatus(String orderId, OrderStatus status) {
        Order order = findOrder(orderId);
        UserResponse user = userService.getCurrentUser();
        if (user.getRole() != Roles.ADMIN) {
            Restaurant restaurant = requireRestaurant(order.getRestaurantId());
            if (!user.getId().equals(restaurant.getOwnerId())) {
                throw new AccessDeniedException("You cannot update this order");
            }
        }
        order.setOrderStatus(status);
        orderRepository.save(order);
    }

    private Restaurant requireRestaurant(String restaurantId) {
        Restaurant restaurant = restaurantRepository.findByRestaurantId(restaurantId);
        if (restaurant == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Restaurant not found");
        }
        return restaurant;
    }

    private Order findOrder(String orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));
    }

    private OrderResponse toResponse(Order order) {
        return OrderResponse.builder()
                .id(order.getId())
                .userId(order.getUserId())
                .restaurantId(order.getRestaurantId())
                .userAddress(order.getUserAddress())
                .phoneNumber(order.getPhoneNumber())
                .email(order.getEmail())
                .orderedItems(order.getOrderedItems())
                .amount(order.getAmount())
                .orderStatus(order.getOrderStatus())
                .razorpayOrderId(order.getRazorpayOrderId())
                .paymentStatus(order.getPaymentStatus())
                .keyId(razorpayKeyId)
                .build();
    }
}
