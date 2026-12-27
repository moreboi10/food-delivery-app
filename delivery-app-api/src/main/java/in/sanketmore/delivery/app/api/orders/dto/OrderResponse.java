package in.sanketmore.delivery.app.api.orders.dto;

import in.sanketmore.delivery.app.api.orders.entity.OrderItem;
import in.sanketmore.delivery.app.api.orders.entity.OrderStatus;
import lombok.Builder;
import lombok.Data;
import org.springframework.data.annotation.Id;

import java.util.List;


@Data
@Builder
public class OrderResponse  {
    @Id
    private String id;
    private String userId;
    private String restaurantId;
    private String userAddress;
    private String phoneNumber;
    private String email;

    private double amount;
    private OrderStatus orderStatus;
    private List<OrderItem> orderedItems;
    private String razorpayOrderId;
    private String paymentStatus;
    private String keyId;
}
