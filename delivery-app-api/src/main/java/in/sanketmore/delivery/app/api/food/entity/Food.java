package in.sanketmore.delivery.app.api.food.entity;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "foods")
public class Food {

    @Id
    private String id;

    private String restaurantId;

    @NotBlank
    @Size(min = 3 , max = 25)
    private String name;

    @NotBlank
    @Size(min = 10 , max = 100)
    private String description;

    @NotBlank
    private double price;

    @NotBlank
    private String category;

    @NotBlank
    private String imageUrl;

}
