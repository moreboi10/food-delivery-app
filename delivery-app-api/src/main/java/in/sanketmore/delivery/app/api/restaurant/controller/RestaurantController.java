package in.sanketmore.delivery.app.api.restaurant.controller;

import in.sanketmore.delivery.app.api.exceptionhandler.CascadeDeleteException;
import in.sanketmore.delivery.app.api.exceptionhandler.RestaurantAlreadyExistException;
import in.sanketmore.delivery.app.api.exceptionhandler.UnAuthorizedAccess;
import in.sanketmore.delivery.app.api.exceptionhandler.UserNotFoundException;
import in.sanketmore.delivery.app.api.restaurant.dto.RestaurantRequest;
import in.sanketmore.delivery.app.api.restaurant.dto.RestaurantResponse;
import in.sanketmore.delivery.app.api.restaurant.entity.RestaurantStatus;
import in.sanketmore.delivery.app.api.restaurant.service.RestaurantService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/restaurants")
@RequiredArgsConstructor
@Tag(name = "Restaurant API's")
public class RestaurantController {

    private final RestaurantService restaurantService;

    // Add Restaurant
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RestaurantResponse addRestaurant(
            @RequestBody RestaurantRequest request)
            throws RestaurantAlreadyExistException, UserNotFoundException {

        return restaurantService.addRestaurant(request);
    }

    // Get all restaurants (Admin)
    @GetMapping
    public List<RestaurantResponse> getAllRestaurant() {

        return restaurantService.getAllRestaurant();
    }

    // Get my restaurant
    @GetMapping("/my/{restaurantId}")
    public List<RestaurantResponse> getMyRestaurant(
            @PathVariable String restaurantId) {

        return restaurantService.getMyRestaurant(restaurantId);
    }

    // Delete / Permanently close restaurant
    @DeleteMapping("/{restaurantId}")
    public RestaurantResponse deleteRestaurant(
            @PathVariable String restaurantId)
            throws UserNotFoundException,
            UnAuthorizedAccess,
            CascadeDeleteException {

        return restaurantService.deleteRestaurant(restaurantId);
    }

    // Change restaurant status
    @PatchMapping("/{restaurantId}/status")
    public RestaurantResponse changeRestaurantStatus(
            @PathVariable String restaurantId,
            @RequestParam RestaurantStatus status) {

        return restaurantService.changeRestaurantStatus(
                restaurantId, status);
    }

    // Update restaurant details
    @PutMapping("/{restaurantId}")
    public RestaurantResponse updateRestaurant(
            @PathVariable String restaurantId,
            @RequestBody RestaurantRequest request) {

        return restaurantService.updateRestaurant(
                restaurantId, request);
    }
}
