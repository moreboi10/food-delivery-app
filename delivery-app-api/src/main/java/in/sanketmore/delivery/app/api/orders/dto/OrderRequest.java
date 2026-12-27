package in.sanketmore.delivery.app.api.orders.dto;


import in.sanketmore.delivery.app.api.orders.entity.OrderItem;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;


@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderRequest {

    @NotBlank
    private String restaurantId;

    @NotEmpty
    @Valid
    private List<OrderItem> orderedItems;

    @NotBlank
    private String userAddress;

    @Positive
    private double amount;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    private String phoneNumber;
}
