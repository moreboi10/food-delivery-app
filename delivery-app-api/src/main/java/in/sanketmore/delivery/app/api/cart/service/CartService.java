package in.sanketmore.delivery.app.api.cart.service;


import in.sanketmore.delivery.app.api.cart.dto.CartRequest;
import in.sanketmore.delivery.app.api.cart.dto.CartQuantityRequest;
import in.sanketmore.delivery.app.api.cart.dto.CartResponse;

public interface CartService {

    CartResponse addToCart(CartRequest request);

    CartResponse getCart();

    CartResponse updateCartItem(String foodId, CartQuantityRequest request);

    CartResponse removeCartItem(String foodId);

    CartResponse clearCart();

}
