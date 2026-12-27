package in.sanketmore.delivery.app.api.restaurant.dto;

import in.sanketmore.delivery.app.api.restaurant.entity.RestaurantStatus;

public record RestaurantResponse(
        String restaurantId,
        String name,
        String email,
        long contact,
        String address,
        RestaurantStatus restaurantStatus,
        String description,
        String openTime,
        String closeTime
) {

}
