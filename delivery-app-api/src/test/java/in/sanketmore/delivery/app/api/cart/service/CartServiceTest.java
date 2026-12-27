package in.sanketmore.delivery.app.api.cart.service;

import in.sanketmore.delivery.app.api.cart.dto.CartQuantityRequest;
import in.sanketmore.delivery.app.api.cart.dto.CartRequest;
import in.sanketmore.delivery.app.api.cart.dto.CartResponse;
import in.sanketmore.delivery.app.api.cart.entity.Cart;
import in.sanketmore.delivery.app.api.cart.repository.CartRepository;
import in.sanketmore.delivery.app.api.food.entity.Food;
import in.sanketmore.delivery.app.api.food.repository.FoodRepository;
import in.sanketmore.delivery.app.api.user.dto.UserResponse;
import in.sanketmore.delivery.app.api.user.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyIterable;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

    private static final String USER_ID = "user-123";
    private static final String FIRST_FOOD_ID = "food-456";
    private static final String SECOND_FOOD_ID = "food-789";

    @Mock
    private CartRepository cartRepository;

    @Mock
    private FoodRepository foodRepository;

    @Mock
    private UserService userService;

    private CartServiceImpl cartService;

    @BeforeEach
    void setUp() {
        cartService = new CartServiceImpl(cartRepository, foodRepository, userService);
        when(userService.getCurrentUser())
                .thenReturn(UserResponse.builder().id(USER_ID).build());
        lenient().when(cartRepository.save(any(Cart.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void getCart_returnsEmptyCart_whenNoneExists() {
        when(cartRepository.findByUserId(USER_ID)).thenReturn(Optional.empty());

        CartResponse response = cartService.getCart();

        assertThat(response.getUserId()).isEqualTo(USER_ID);
        assertThat(response.getItems()).isEmpty();
        verify(cartRepository).findByUserId(USER_ID);
    }

    @Test
    void addItem_createsCartAndPersistsQuantity() {
        Food food = food(FIRST_FOOD_ID);
        when(cartRepository.findByUserId(USER_ID)).thenReturn(Optional.empty());
        when(foodRepository.findById(FIRST_FOOD_ID)).thenReturn(Optional.of(food));
        when(foodRepository.findAllById(anyIterable())).thenReturn(List.of(food));

        CartResponse response = cartService.addToCart(
                CartRequest.builder().foodId(FIRST_FOOD_ID).quantity(3).build());

        ArgumentCaptor<Cart> savedCart = ArgumentCaptor.forClass(Cart.class);
        verify(cartRepository).save(savedCart.capture());
        assertThat(savedCart.getValue().getUserId()).isEqualTo(USER_ID);
        assertThat(savedCart.getValue().getItems()).containsEntry(FIRST_FOOD_ID, 3);
        assertThat(response.getItems()).singleElement()
                .extracting(item -> item.getQuantity())
                .isEqualTo(3);
    }

    @Test
    void addItem_incrementsQuantity_whenItemAlreadyExists() {
        Food food = food(FIRST_FOOD_ID);
        Cart cart = new Cart(
                null, USER_ID, new LinkedHashMap<>(Map.of(FIRST_FOOD_ID, 2)));
        when(cartRepository.findByUserId(USER_ID)).thenReturn(Optional.of(cart));
        when(foodRepository.findById(FIRST_FOOD_ID)).thenReturn(Optional.of(food));
        when(foodRepository.findAllById(anyIterable())).thenReturn(List.of(food));

        CartResponse response = cartService.addToCart(
                CartRequest.builder().foodId(FIRST_FOOD_ID).quantity(3).build());

        assertThat(cart.getItems()).containsEntry(FIRST_FOOD_ID, 5);
        assertThat(response.getItems()).singleElement()
                .extracting(item -> item.getQuantity())
                .isEqualTo(5);
    }

    @Test
    void updateQuantity_removesItem_whenQuantityIsZero() {
        Food food = food(FIRST_FOOD_ID);
        Cart cart = new Cart(
                null, USER_ID, new LinkedHashMap<>(Map.of(FIRST_FOOD_ID, 2)));
        when(cartRepository.findByUserId(USER_ID)).thenReturn(Optional.of(cart));

        CartResponse response = cartService.updateCartItem(
                FIRST_FOOD_ID, new CartQuantityRequest(0));

        assertThat(cart.getItems()).doesNotContainKey(FIRST_FOOD_ID);
        assertThat(response.getItems()).isEmpty();
        verify(cartRepository).save(cart);
    }

    @Test
    void removeItem_deletesOnlyTargetFood() {
        Food firstFood = food(FIRST_FOOD_ID);
        Food secondFood = food(SECOND_FOOD_ID);
        Cart cart = new Cart(null, USER_ID, new LinkedHashMap<>(Map.of(
                FIRST_FOOD_ID, 2,
                SECOND_FOOD_ID, 1)));
        when(cartRepository.findByUserId(USER_ID)).thenReturn(Optional.of(cart));
        when(foodRepository.findAllById(anyIterable()))
                .thenReturn(List.of(firstFood, secondFood));

        CartResponse response = cartService.removeCartItem(FIRST_FOOD_ID);

        assertThat(cart.getItems()).containsOnly(entry(SECOND_FOOD_ID, 1));
        assertThat(response.getItems()).singleElement()
                .extracting(item -> item.getFoodId())
                .isEqualTo(SECOND_FOOD_ID);
        verify(cartRepository).save(cart);
    }

    @Test
    void clearCart_emptiesUserCart() {
        CartResponse response = cartService.clearCart();

        assertThat(response.getUserId()).isEqualTo(USER_ID);
        assertThat(response.getItems()).isEmpty();
        verify(cartRepository).deleteByUserId(USER_ID);
    }

    private Food food(String foodId) {
        return Food.builder()
                .id(foodId)
                .name("Biryani")
                .price(249)
                .category("Rice")
                .description("Fresh spiced rice dish")
                .imageUrl("https://foodies.test/biryani.png")
                .restaurantId("restaurant-789")
                .build();
    }

    private Map.Entry<String, Integer> entry(String key, Integer value) {
        return Map.entry(key, value);
    }
}
