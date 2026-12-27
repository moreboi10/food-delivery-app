package in.sanketmore.delivery.app.api.payments.dto;

public record PaymentRequest(
        String paymentid,
        String razorpayOrderId,
        String razorpayPaymentId

) {
}
