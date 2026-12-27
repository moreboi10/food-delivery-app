package in.sanketmore.delivery.app.api.cart.repository;

import in.sanketmore.delivery.app.api.cart.entity.Cart;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CartRepository extends MongoRepository<Cart,String> {

    Optional<Cart> findByUserId(String userId);

    void deleteByUserId(String userId);
}
