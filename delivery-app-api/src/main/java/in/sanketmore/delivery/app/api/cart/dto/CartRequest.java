package in.sanketmore.delivery.app.api.cart.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartRequest {

    @NotBlank
    private String foodId;

    @Builder.Default
    @Positive
    private Integer quantity = 1;

}
