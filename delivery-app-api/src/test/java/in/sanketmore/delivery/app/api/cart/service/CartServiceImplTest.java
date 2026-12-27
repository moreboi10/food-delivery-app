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
class CartServiceImplTest {

    private static final String USER_ID = "user-123";
    private static final String FOOD_ID = "food-456";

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
        when(userService.getCurrentUser()).thenReturn(UserResponse.builder().id(USER_ID).build());
        lenient().when(cartRepository.save(any(Cart.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void returnsAnEmptyCartForTheAuthenticatedUserWhenNoCartExists() {
        when(cartRepository.findByUserId(USER_ID)).thenReturn(Optional.empty());

        CartResponse response = cartService.getCart();

        assertThat(response.getUserId()).isEqualTo(USER_ID);
        assertThat(response.getItems()).isEmpty();
        verify(cartRepository).findByUserId(USER_ID);
    }

    @Test
    void addsDefaultQuantityAndMapsFoodDetailsIntoOrderItems() {
        Food food = food();
        when(cartRepository.findByUserId(USER_ID)).thenReturn(Optional.empty());
        when(foodRepository.findById(FOOD_ID)).thenReturn(Optional.of(food));
        when(foodRepository.findAllById(anyIterable())).thenReturn(List.of(food));

        CartResponse response = cartService.addToCart(
                CartRequest.builder().foodId(FOOD_ID).build());

        assertThat(response.getUserId()).isEqualTo(USER_ID);
        assertThat(response.getItems()).singleElement().satisfies(item -> {
            assertThat(item.getFoodId()).isEqualTo(FOOD_ID);
            assertThat(item.getName()).isEqualTo("Biryani");
            assertThat(item.getPrice()).isEqualTo(249);
            assertThat(item.getCategory()).isEqualTo("Rice");
            assertThat(item.getDescription()).isEqualTo("Fresh spiced rice dish");
            assertThat(item.getImageUrl()).isEqualTo("https://foodies.test/biryani.png");
            assertThat(item.getRestaurantId()).isEqualTo("restaurant-789");
            assertThat(item.getQuantity()).isEqualTo(1);
        });

        ArgumentCaptor<Cart> savedCart = ArgumentCaptor.forClass(Cart.class);
        verify(cartRepository).save(savedCart.capture());
        assertThat(savedCart.getValue().getUserId()).isEqualTo(USER_ID);
        assertThat(savedCart.getValue().getItems()).containsEntry(FOOD_ID, 1);
    }

    @Test
    void incrementsExistingItemByRequestedQuantity() {
        Food food = food();
        Cart cart = new Cart(null, USER_ID, new LinkedHashMap<>(Map.of(FOOD_ID, 2)));
        when(cartRepository.findByUserId(USER_ID)).thenReturn(Optional.of(cart));
        when(foodRepository.findById(FOOD_ID)).thenReturn(Optional.of(food));
        when(foodRepository.findAllById(anyIterable())).thenReturn(List.of(food));

        CartResponse response = cartService.addToCart(
                CartRequest.builder().foodId(FOOD_ID).quantity(3).build());

        assertThat(response.getItems()).singleElement()
                .extracting(item -> item.getQuantity())
                .isEqualTo(5);
    }

    @Test
    void updatesAnExistingQuantityExactlyAndRemovesWhenQuantityIsZero() {
        Food food = food();
        Cart cart = new Cart(null, USER_ID, new LinkedHashMap<>(Map.of(FOOD_ID, 2)));
        when(cartRepository.findByUserId(USER_ID)).thenReturn(Optional.of(cart));
        when(foodRepository.findAllById(anyIterable())).thenReturn(List.of(food));

        CartResponse updated = cartService.updateCartItem(
                FOOD_ID, new CartQuantityRequest(7));

        assertThat(updated.getItems()).singleElement()
                .extracting(item -> item.getQuantity())
                .isEqualTo(7);

        when(cartRepository.findByUserId(USER_ID)).thenReturn(Optional.of(cart));
        CartResponse removed = cartService.updateCartItem(
                FOOD_ID, new CartQuantityRequest(0));

        assertThat(removed.getItems()).isEmpty();
    }

    @Test
    void removesSingleItemsAndClearsOnlyTheAuthenticatedUsersCart() {
        Cart cart = new Cart(null, USER_ID, new LinkedHashMap<>(Map.of(FOOD_ID, 1)));
        when(cartRepository.findByUserId(USER_ID)).thenReturn(Optional.of(cart));

        CartResponse removed = cartService.removeCartItem(FOOD_ID);

        assertThat(removed.getItems()).isEmpty();
        verify(cartRepository).save(cart);

        CartResponse cleared = cartService.clearCart();

        assertThat(cleared.getUserId()).isEqualTo(USER_ID);
        assertThat(cleared.getItems()).isEmpty();
        verify(cartRepository).deleteByUserId(USER_ID);
    }

    private Food food() {
        return Food.builder()
                .id(FOOD_ID)
                .name("Biryani")
                .price(249)
                .category("Rice")
                .description("Fresh spiced rice dish")
                .imageUrl("https://foodies.test/biryani.png")
                .restaurantId("restaurant-789")
                .build();
    }
}
