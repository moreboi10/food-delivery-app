package in.sanketmore.delivery.app.api.orders.service;

import com.razorpay.OrderClient;
import com.razorpay.RazorpayClient;
import in.sanketmore.delivery.app.api.cart.service.CartService;
import in.sanketmore.delivery.app.api.orders.dto.OrderRequest;
import in.sanketmore.delivery.app.api.orders.dto.OrderResponse;
import in.sanketmore.delivery.app.api.orders.dto.PaymentVerificationRequest;
import in.sanketmore.delivery.app.api.orders.entity.Order;
import in.sanketmore.delivery.app.api.orders.entity.OrderItem;
import in.sanketmore.delivery.app.api.orders.entity.OrderStatus;
import in.sanketmore.delivery.app.api.orders.repository.OrderRepository;
import in.sanketmore.delivery.app.api.restaurant.Repository.RestaurantRepository;
import in.sanketmore.delivery.app.api.restaurant.entity.Restaurant;
import in.sanketmore.delivery.app.api.user.dto.UserResponse;
import in.sanketmore.delivery.app.api.user.entity.Roles;
import in.sanketmore.delivery.app.api.user.service.UserService;
import org.json.JSONObject;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceImplTest {

    @Mock
    private UserService userService;

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private RestaurantRepository restaurantRepository;

    @Mock
    private CartService cartService;

    @Mock
    private RazorpayClient razorpayClient;

    @Mock
    private OrderClient razorpayOrderClient;

    @InjectMocks
    private OrderServiceImpl orderService;

    @BeforeEach
    void setUp() {
        razorpayClient.orders = razorpayOrderClient;
        ReflectionTestUtils.setField(orderService, "razorpayKeyId", "rzp_test_key");
        ReflectionTestUtils.setField(orderService, "razorpayKeySecret", "test_secret");
    }

    @Test
    void createOrderStoresCustomerAndRestaurantWithInitialStatus() throws Exception {
        OrderItem item = OrderItem.builder()
                .foodId("food-1")
                .name("Noodles")
                .quantity(2)
                .price(250)
                .build();
        OrderRequest request = OrderRequest.builder()
                .restaurantId("restaurant-1")
                .userAddress("123 Food Street, Pune")
                .phoneNumber("9876543210")
                .email("customer@example.com")
                .orderedItems(List.of(item))
                .amount(250)
                .build();
        when(userService.getCurrentUser()).thenReturn(UserResponse.builder()
                .id("user-1")
                .role(Roles.USER)
                .build());
        when(restaurantRepository.findByRestaurantId("restaurant-1"))
                .thenReturn(Restaurant.builder()
                        .restaurantId("restaurant-1")
                        .ownerId("restaurant-owner")
                        .build());
        when(razorpayOrderClient.create(any(JSONObject.class)))
                .thenReturn(new com.razorpay.Order(new JSONObject().put("id", "rp-order-1")));
        when(orderRepository.save(any(Order.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        OrderResponse response = orderService.createOrder(request);

        ArgumentCaptor<Order> savedOrder = ArgumentCaptor.forClass(Order.class);
        verify(orderRepository).save(savedOrder.capture());
        assertThat(savedOrder.getValue().getUserId()).isEqualTo("user-1");
        assertThat(savedOrder.getValue().getRestaurantId()).isEqualTo("restaurant-1");
        assertThat(savedOrder.getValue().getOrderStatus()).isEqualTo(OrderStatus.NOT_ACCEPTED);
        assertThat(savedOrder.getValue().getPaymentStatus()).isEqualTo("PENDING");
        assertThat(savedOrder.getValue().getRazorpayOrderId()).isEqualTo("rp-order-1");
        assertThat(savedOrder.getValue().getOrderedItems()).containsExactly(item);
        assertThat(response.getUserAddress()).isEqualTo(request.getUserAddress());
        assertThat(response.getEmail()).isEqualTo(request.getEmail());
        assertThat(response.getPhoneNumber()).isEqualTo(request.getPhoneNumber());
        assertThat(response.getAmount()).isEqualTo(request.getAmount());
        assertThat(response.getOrderStatus()).isEqualTo(OrderStatus.NOT_ACCEPTED);
        assertThat(response.getPaymentStatus()).isEqualTo("PENDING");
        assertThat(response.getRazorpayOrderId()).isEqualTo("rp-order-1");
        assertThat(response.getKeyId()).isEqualTo("rzp_test_key");
        ArgumentCaptor<JSONObject> razorpayRequest = ArgumentCaptor.forClass(JSONObject.class);
        verify(razorpayOrderClient).create(razorpayRequest.capture());
        assertThat(razorpayRequest.getValue().getInt("amount")).isEqualTo(25000);
        assertThat(razorpayRequest.getValue().getString("currency")).isEqualTo("INR");
    }

    @Test
    void verifyPaymentMarksOrderPaidAndClearsUsersCart() throws Exception {
        String signature = sign("rp-order-1", "rp-payment-1", "test_secret");
        PaymentVerificationRequest request = PaymentVerificationRequest.builder()
                .razorpayOrderId("rp-order-1")
                .razorpayPaymentId("rp-payment-1")
                .razorpaySignature(signature)
                .build();
        Order order = Order.builder()
                .id("order-1")
                .userId("user-1")
                .razorpayOrderId("rp-order-1")
                .paymentStatus("PENDING")
                .build();
        when(orderRepository.findByRazorpayOrderId("rp-order-1"))
                .thenReturn(Optional.of(order));
        when(userService.getCurrentUser()).thenReturn(UserResponse.builder()
                .id("user-1")
                .role(Roles.USER)
                .build());
        when(orderRepository.save(any(Order.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        OrderResponse response = orderService.verifyPayment(request);

        assertThat(response.getPaymentStatus()).isEqualTo("PAID");
        assertThat(order.getRazorpayPaymentId()).isEqualTo("rp-payment-1");
        assertThat(order.getRazorpaySignature()).isEqualTo(signature);
        verify(cartService).clearCart();
    }

    @Test
    void verifyPaymentMarksOrderFailedAndReturnsBadRequestForInvalidSignature() {
        PaymentVerificationRequest request = PaymentVerificationRequest.builder()
                .razorpayOrderId("rp-order-1")
                .razorpayPaymentId("rp-payment-1")
                .razorpaySignature("invalid")
                .build();
        Order order = Order.builder()
                .id("order-1")
                .userId("user-1")
                .razorpayOrderId("rp-order-1")
                .paymentStatus("PENDING")
                .build();
        when(orderRepository.findByRazorpayOrderId("rp-order-1"))
                .thenReturn(Optional.of(order));
        when(userService.getCurrentUser()).thenReturn(UserResponse.builder()
                .id("user-1")
                .role(Roles.USER)
                .build());

        assertThatThrownBy(() -> orderService.verifyPayment(request))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("400 BAD_REQUEST");

        assertThat(order.getPaymentStatus()).isEqualTo("FAILED");
        verify(orderRepository).save(order);
    }

    @Test
    void restaurantOwnerCanRejectTheirRestaurantOrder() {
        Order order = Order.builder()
                .id("order-1")
                .userId("customer-1")
                .restaurantId("restaurant-1")
                .build();
        when(orderRepository.findById("order-1")).thenReturn(Optional.of(order));
        when(userService.getCurrentUser()).thenReturn(UserResponse.builder()
                .id("restaurant-owner")
                .role(Roles.RESTAURANT)
                .build());
        when(restaurantRepository.findByRestaurantId("restaurant-1"))
                .thenReturn(Restaurant.builder()
                        .restaurantId("restaurant-1")
                        .ownerId("restaurant-owner")
                        .build());

        orderService.removeOrder("order-1");

        verify(orderRepository).delete(order);
    }

    @Test
    void restaurantFallbackReturnsOnlyItsOrders() {
        Order order = Order.builder()
                .id("order-1")
                .restaurantId("restaurant-1")
                .build();
        when(userService.getCurrentUser()).thenReturn(UserResponse.builder()
                .id("restaurant-owner")
                .role(Roles.RESTAURANT)
                .build());
        when(restaurantRepository.findByOwnerId("restaurant-owner"))
                .thenReturn(Optional.of(Restaurant.builder()
                        .restaurantId("restaurant-1")
                        .ownerId("restaurant-owner")
                        .build()));
        when(orderRepository.findByRestaurantId("restaurant-1")).thenReturn(List.of(order));

        List<OrderResponse> orders = orderService.getOrdersOfAllUsers();

        assertThat(orders).hasSize(1);
        assertThat(orders.get(0).getRestaurantId()).isEqualTo("restaurant-1");
    }

    private String sign(String orderId, String paymentId, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        byte[] digest = mac.doFinal((orderId + "|" + paymentId).getBytes(StandardCharsets.UTF_8));
        return HexFormat.of().formatHex(digest);
    }
}
