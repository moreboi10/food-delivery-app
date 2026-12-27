package in.sanketmore.delivery.app.api.payments.entity;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;



@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "payments")
public class Payment {

    @Id
    private String paymentId;

    @NotBlank
    private PaymentStatus paymentStatus;

    @NotBlank
    private String razorpayOrderId;

    @NotBlank
    private String razorpaySignature;

    @NotBlank
    private String razorpayPaymentId;
}
