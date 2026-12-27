package in.sanketmore.delivery.app.api.security;

import in.sanketmore.delivery.app.api.cart.controller.CartController;
import in.sanketmore.delivery.app.api.cart.dto.CartResponse;
import in.sanketmore.delivery.app.api.cart.service.CartService;
import in.sanketmore.delivery.app.api.config.SecurityConfig;
import in.sanketmore.delivery.app.api.orders.controller.OrderController;
import in.sanketmore.delivery.app.api.orders.dto.OrderResponse;
import in.sanketmore.delivery.app.api.orders.service.OrderService;
import in.sanketmore.delivery.app.api.util.JwtUtil;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {CartController.class, OrderController.class})
@Import(SecurityConfig.class)
class CartAndOrderSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CartService cartService;

    @MockitoBean
    private OrderService orderService;

    @MockitoBean
    private UserDetailsService userDetailsService;

    @MockitoBean
    private JwtUtil jwtUtil;

    @Test
    void unauthenticatedCartGet_isRejected() throws Exception {
        int responseStatus = mockMvc.perform(get("/api/v1/cart"))
                .andReturn()
                .getResponse()
                .getStatus();

        assertThat(responseStatus).isIn(401, 403);
    }

    @Test
    @WithMockUser(roles = "USER")
    void userCanGetCartAndCreateOrder() throws Exception {
        when(cartService.getCart()).thenReturn(CartResponse.builder().build());
        when(orderService.createOrder(any())).thenReturn(OrderResponse.builder().build());

        mockMvc.perform(get("/api/v1/cart"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/orders/create")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "restaurantId": "restaurant-1",
                                  "orderedItems": [
                                    {
                                      "foodId": "food-1",
                                      "name": "Noodles",
                                      "price": 250,
                                      "quantity": 1
                                    }
                                  ],
                                  "userAddress": "123 Food Street",
                                  "amount": 250,
                                  "email": "user@example.com",
                                  "phoneNumber": "9876543210"
                                }
                                """))
                .andExpect(status().isCreated());

        verify(cartService).getCart();
        verify(orderService).createOrder(any());
    }

    @Test
    @WithMockUser(roles = "RESTAURANT")
    void restaurantCannotPostToCart() throws Exception {
        mockMvc.perform(post("/api/v1/cart")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"foodId":"food-1","quantity":1}
                                """))
                .andExpect(status().isForbidden());

        verify(cartService, never()).addToCart(any());
    }
}
