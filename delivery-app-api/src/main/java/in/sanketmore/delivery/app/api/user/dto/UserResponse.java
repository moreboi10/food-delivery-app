package in.sanketmore.delivery.app.api.user.dto;

import in.sanketmore.delivery.app.api.orders.entity.Order;
import in.sanketmore.delivery.app.api.user.entity.Roles;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserResponse {
    private String id;
    private String name;
    private long contact;
    private String email;
    private Roles role;
    private List<Order> userOrders;
}
