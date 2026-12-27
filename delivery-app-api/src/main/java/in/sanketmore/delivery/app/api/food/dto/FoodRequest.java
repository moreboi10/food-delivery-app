package in.sanketmore.delivery.app.api.food.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FoodRequest {

    private String restaurantId;
    private String name;
    private String description;
    private double price;
    private String category;


}
