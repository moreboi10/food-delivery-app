package in.sanketmore.delivery.app.api.orders.repository;

import in.sanketmore.delivery.app.api.orders.entity.Order;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;


@Repository
public interface OrderRepository extends MongoRepository<Order, String> {
    List<Order> findByUserId(String userId);

    List<Order> findByRestaurantId(String restaurantId);

    Optional<Order> findByRazorpayOrderId(String razorpayOrderId);

}
