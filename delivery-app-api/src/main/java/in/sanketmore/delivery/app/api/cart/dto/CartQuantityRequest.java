package in.sanketmore.delivery.app.api.cart.dto;

import jakarta.validation.constraints.NotNull;

public record CartQuantityRequest(
        @NotNull Integer quantity
) {
}
