package in.sanketmore.delivery.app.api.food.repository;

import in.sanketmore.delivery.app.api.food.entity.Food;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FoodRepository extends MongoRepository<Food,String> {
    boolean existsByRestaurantIdAndName(String restaurantId, String name);
}
