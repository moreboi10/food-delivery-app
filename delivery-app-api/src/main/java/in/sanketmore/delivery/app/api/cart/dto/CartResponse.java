package in.sanketmore.delivery.app.api.cart.dto;

import in.sanketmore.delivery.app.api.orders.entity.OrderItem;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartResponse {

    private String id;
    private String userId;

    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();

}
