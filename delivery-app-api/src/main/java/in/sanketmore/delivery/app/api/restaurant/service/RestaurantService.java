package in.sanketmore.delivery.app.api.restaurant.service;

import in.sanketmore.delivery.app.api.restaurant.dto.RestaurantRequest;
import in.sanketmore.delivery.app.api.restaurant.dto.RestaurantResponse;
import in.sanketmore.delivery.app.api.restaurant.entity.RestaurantStatus;

import java.util.List;


public interface RestaurantService {



    public RestaurantResponse addRestaurant(RestaurantRequest request);

    public List<RestaurantResponse> getAllRestaurant();

    public List<RestaurantResponse> getMyRestaurant(String restaurantId);

    public RestaurantResponse deleteRestaurant(String restaurantId);

    public RestaurantResponse changeRestaurantStatus(String restaurantId, RestaurantStatus status);

    public RestaurantResponse updateRestaurant(String restaurantId,RestaurantRequest request);


}
