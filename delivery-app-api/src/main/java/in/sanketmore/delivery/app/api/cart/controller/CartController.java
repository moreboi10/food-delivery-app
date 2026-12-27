package in.sanketmore.delivery.app.api.cart.controller;

import in.sanketmore.delivery.app.api.cart.dto.CartRequest;
import in.sanketmore.delivery.app.api.cart.dto.CartQuantityRequest;
import in.sanketmore.delivery.app.api.cart.dto.CartResponse;
import in.sanketmore.delivery.app.api.cart.service.CartService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@AllArgsConstructor
@RequestMapping("/api/v1/cart")
@Tag(name = "Cart API's")
public class CartController {

    private final CartService cartService;

    @PostMapping
    public CartResponse addToCart(@Valid @RequestBody CartRequest request) {
        return cartService.addToCart(request);
    }

    @GetMapping
    public CartResponse getCart() {
        return cartService.getCart();
    }

    @DeleteMapping
    public CartResponse clearCart() {
        return cartService.clearCart();
    }

    @PutMapping("/{foodId}")
    public CartResponse updateCartItem(
            @PathVariable String foodId,
            @Valid @RequestBody CartQuantityRequest request) {
        return cartService.updateCartItem(foodId, request);
    }

    @DeleteMapping("/{foodId}")
    public CartResponse removeCartItem(@PathVariable String foodId) {
        return cartService.removeCartItem(foodId);
    }
}
