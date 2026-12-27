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
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    private static final String USER_ID = "user-123";
    private static final String ORDER_ID = "rp-order-123";
    private static final String PAYMENT_ID = "rp-payment-456";
    private static final String SECRET = "test_secret";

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
        ReflectionTestUtils.setField(orderService, "razorpayKeySecret", SECRET);
    }

    @Test
    void createOrderWithPayment_savesPendingOrderWithRazorpayOrderId() throws Exception {
        OrderRequest request = orderRequest();
        when(userService.getCurrentUser()).thenReturn(user(USER_ID, Roles.USER));
        when(restaurantRepository.findByRestaurantId("restaurant-1"))
                .thenReturn(Restaurant.builder().restaurantId("restaurant-1").build());
        when(razorpayOrderClient.create(any(JSONObject.class)))
                .thenReturn(new com.razorpay.Order(
                        new JSONObject().put("id", ORDER_ID)));
        when(orderRepository.save(any(Order.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        OrderResponse response = orderService.createOrder(request);

        ArgumentCaptor<Order> savedOrder = ArgumentCaptor.forClass(Order.class);
        verify(orderRepository).save(savedOrder.capture());
        assertThat(savedOrder.getValue().getUserId()).isEqualTo(USER_ID);
        assertThat(savedOrder.getValue().getOrderStatus())
                .isEqualTo(OrderStatus.NOT_ACCEPTED);
        assertThat(savedOrder.getValue().getPaymentStatus()).isEqualTo("PENDING");
        assertThat(savedOrder.getValue().getRazorpayOrderId()).isEqualTo(ORDER_ID);
        assertThat(response.getRazorpayOrderId()).isEqualTo(ORDER_ID);
    }

    @Test
    void verifyPayment_marksPaidAndClearsCart_whenSignatureValid() throws Exception {
        String signature = sign(ORDER_ID, PAYMENT_ID);
        PaymentVerificationRequest request =
                paymentRequest(ORDER_ID, PAYMENT_ID, signature);
        Order order = order();
        when(orderRepository.findByRazorpayOrderId(ORDER_ID))
                .thenReturn(Optional.of(order));
        when(userService.getCurrentUser()).thenReturn(user(USER_ID, Roles.USER));
        when(orderRepository.save(any(Order.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        OrderResponse response = orderService.verifyPayment(request);

        assertThat(response.getPaymentStatus()).isEqualTo("PAID");
        assertThat(order.getRazorpayPaymentId()).isEqualTo(PAYMENT_ID);
        assertThat(order.getRazorpaySignature()).isEqualTo(signature);
        verify(cartService).clearCart();
    }

    @Test
    void verifyPayment_marksFailedAndDoesNotClearCart_whenSignatureInvalid() {
        PaymentVerificationRequest request =
                paymentRequest(ORDER_ID, PAYMENT_ID, "invalid-signature");
        Order order = order();
        when(orderRepository.findByRazorpayOrderId(ORDER_ID))
                .thenReturn(Optional.of(order));
        when(userService.getCurrentUser()).thenReturn(user(USER_ID, Roles.USER));

        assertThatThrownBy(() -> orderService.verifyPayment(request))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("400 BAD_REQUEST");

        assertThat(order.getPaymentStatus()).isEqualTo("FAILED");
        verify(orderRepository).save(order);
        verify(cartService, never()).clearCart();
    }

    @Test
    void updateOrderStatus_updatesEnumStatus() {
        Order order = order();
        order.setRestaurantId("restaurant-1");
        when(orderRepository.findById("order-1")).thenReturn(Optional.of(order));
        when(userService.getCurrentUser()).thenReturn(user("admin-1", Roles.ADMIN));

        orderService.updateOrderStatus("order-1", OrderStatus.PREPARING);

        ArgumentCaptor<Order> savedOrder = ArgumentCaptor.forClass(Order.class);
        verify(orderRepository).save(savedOrder.capture());
        assertThat(savedOrder.getValue().getOrderStatus())
                .isEqualTo(OrderStatus.PREPARING);
    }

    private OrderRequest orderRequest() {
        return OrderRequest.builder()
                .restaurantId("restaurant-1")
                .orderedItems(List.of(OrderItem.builder()
                        .foodId("food-1")
                        .name("Noodles")
                        .quantity(2)
                        .price(250)
                        .build()))
                .userAddress("123 Food Street, Pune")
                .phoneNumber("9876543210")
                .email("customer@example.com")
                .amount(250)
                .build();
    }

    private PaymentVerificationRequest paymentRequest(
            String razorpayOrderId, String paymentId, String signature) {
        return PaymentVerificationRequest.builder()
                .razorpayOrderId(razorpayOrderId)
                .razorpayPaymentId(paymentId)
                .razorpaySignature(signature)
                .build();
    }

    private Order order() {
        return Order.builder()
                .id("order-1")
                .userId(USER_ID)
                .razorpayOrderId(ORDER_ID)
                .paymentStatus("PENDING")
                .orderStatus(OrderStatus.NOT_ACCEPTED)
                .build();
    }

    private UserResponse user(String userId, Roles role) {
        return UserResponse.builder().id(userId).role(role).build();
    }

    private String sign(String orderId, String paymentId) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        byte[] digest = mac.doFinal(
                (orderId + "|" + paymentId).getBytes(StandardCharsets.UTF_8));
        return HexFormat.of().formatHex(digest);
    }
}
