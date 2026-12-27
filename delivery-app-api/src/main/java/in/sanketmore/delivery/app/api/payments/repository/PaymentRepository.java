package in.sanketmore.delivery.app.api.payments.repository;

import in.sanketmore.delivery.app.api.orders.entity.Order;
import in.sanketmore.delivery.app.api.payments.entity.Payment;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PaymentRepository extends MongoRepository<Payment,String> {
    Optional<Order> findByRazorpayOrderId(String razorpayOrderId);
}
