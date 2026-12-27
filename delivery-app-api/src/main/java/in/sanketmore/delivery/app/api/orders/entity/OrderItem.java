package in.sanketmore.delivery.app.api.orders.entity;

import lombok.Builder;
import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderItem {

    private String foodId;

    private String orderId;

    private String restaurantId;

    private String name;

    private double price;

    private String category;

    private String description;

    private String imageUrl;

    private int quantity;
}
