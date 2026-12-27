package in.sanketmore.delivery.app.api.orders.entity;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Data
@Document(collection = "orders")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Order {
    @Id
    private String id;

    private String userId;

    private String restaurantId;

    @NotBlank
    @Size(min = 5 , max = 100)
    private String userAddress;

    @NotBlank
    @Size(min = 10 , max = 10)
    private String phoneNumber;

    @NotBlank
    @Email
    private String email;

    private List<OrderItem> orderedItems;

    @Positive
    private double amount;

    @NotNull
    private OrderStatus orderStatus;

    private String razorpayOrderId;

    private String razorpayPaymentId;

    private String razorpaySignature;

    private String paymentStatus;

}
