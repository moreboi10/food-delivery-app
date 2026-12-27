package in.sanketmore.delivery.app.api.cart.service;

import in.sanketmore.delivery.app.api.cart.dto.CartQuantityRequest;
import in.sanketmore.delivery.app.api.cart.dto.CartRequest;
import in.sanketmore.delivery.app.api.cart.dto.CartResponse;
import in.sanketmore.delivery.app.api.cart.entity.Cart;
import in.sanketmore.delivery.app.api.cart.repository.CartRepository;
import in.sanketmore.delivery.app.api.food.entity.Food;
import in.sanketmore.delivery.app.api.food.repository.FoodRepository;
import in.sanketmore.delivery.app.api.orders.entity.OrderItem;
import in.sanketmore.delivery.app.api.user.dto.UserResponse;
import in.sanketmore.delivery.app.api.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final FoodRepository foodRepository;
    private final UserService userService;

    @Override
    public CartResponse addToCart(CartRequest request) {
        String userId = getCurrentUserId();
        Food food = foodRepository.findById(request.getFoodId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Food not found"));

        Cart cart = findCart(userId)
                .orElseGet(() -> new Cart(userId, new LinkedHashMap<>()));
        Map<String, Integer> items = copyItems(cart);
        int quantity = request.getQuantity() == null ? 1 : request.getQuantity();
        items.merge(food.getId(), quantity, Integer::sum);
        cart.setItems(items);

        return toResponse(cartRepository.save(cart));
    }

    @Override
    public CartResponse getCart() {
        String userId = getCurrentUserId();
        return toResponse(findCart(userId)
                .orElseGet(() -> new Cart(null, userId, new LinkedHashMap<>())));
    }

    @Override
    public CartResponse updateCartItem(String foodId, CartQuantityRequest request) {
        String userId = getCurrentUserId();
        Optional<Cart> storedCart = findCart(userId);
        if (storedCart.isEmpty()) {
            return toResponse(new Cart(null, userId, new LinkedHashMap<>()));
        }

        Cart cart = storedCart.get();
        Map<String, Integer> items = copyItems(cart);
        if (request.quantity() <= 0) {
            items.remove(foodId);
        } else if (items.containsKey(foodId)) {
            items.put(foodId, request.quantity());
        }
        cart.setItems(items);
        return toResponse(cartRepository.save(cart));
    }

    @Override
    public CartResponse removeCartItem(String foodId) {
        String userId = getCurrentUserId();
        Optional<Cart> storedCart = findCart(userId);
        if (storedCart.isEmpty()) {
            return toResponse(new Cart(null, userId, new LinkedHashMap<>()));
        }

        Cart cart = storedCart.get();
        Map<String, Integer> items = copyItems(cart);
        if (items.remove(foodId) != null) {
            cart.setItems(items);
            cart = cartRepository.save(cart);
        }
        return toResponse(cart);
    }

    @Override
    public CartResponse clearCart() {
        String userId = getCurrentUserId();
        cartRepository.deleteByUserId(userId);
        return toResponse(new Cart(null, userId, new LinkedHashMap<>()));
    }

    private Optional<Cart> findCart(String userId) {
        return cartRepository.findByUserId(userId);
    }

    private Map<String, Integer> copyItems(Cart cart) {
        return cart.getItems() == null
                ? new LinkedHashMap<>()
                : new LinkedHashMap<>(cart.getItems());
    }

    private CartResponse toResponse(Cart cart) {
        Map<String, Integer> quantities = copyItems(cart);
        if (quantities.isEmpty()) {
            return CartResponse.builder()
                    .id(cart.getId())
                    .userId(cart.getUserId())
                    .items(new ArrayList<>())
                    .build();
        }

        Map<String, Food> foodsById = new HashMap<>();
        for (Food food : foodRepository.findAllById(quantities.keySet())) {
            foodsById.put(food.getId(), food);
        }

        List<OrderItem> items = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : quantities.entrySet()) {
            Food food = foodsById.get(entry.getKey());
            if (food == null) {
                continue;
            }
            items.add(OrderItem.builder()
                    .foodId(food.getId())
                    .name(food.getName())
                    .price(food.getPrice())
                    .category(food.getCategory())
                    .description(food.getDescription())
                    .imageUrl(food.getImageUrl())
                    .restaurantId(food.getRestaurantId())
                    .quantity(entry.getValue())
                    .build());
        }

        return CartResponse.builder()
                .id(cart.getId())
                .userId(cart.getUserId())
                .items(items)
                .build();
    }

    private String getCurrentUserId() {
        UserResponse currentUser = userService.getCurrentUser();
        if (currentUser.getId() == null || currentUser.getId().isBlank()) {
            throw new IllegalStateException("Authenticated user has no ID.");
        }
        return currentUser.getId();
    }
}
