package in.sanketmore.delivery.app.api.restaurant.Repository;

import in.sanketmore.delivery.app.api.restaurant.entity.Restaurant;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RestaurantRepository extends MongoRepository<Restaurant,String> {
    public Optional<Restaurant> findByOwnerId(String userId);
    public List<Restaurant> findByName(String name);
    public List<Restaurant> findByAddress(String address);

    public Restaurant findByRestaurantId(String restaurantId);
}
