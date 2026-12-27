package in.sanketmore.delivery.app.api.restaurant.entity;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document (collection = "restaurant")
public class Restaurant{

    @Id
    private String restaurantId;

    private String ownerId;

    @NotBlank
    @Size(min = 4 , max = 20)
    private String name;

    @Email
    @NotBlank
    private String email;


    @NotBlank
    @Size(min = 10 , max = 10)
    private long contact;

    @NotBlank
    private String address;

    @NotBlank
    @Size(min = 10 , max = 250)
    private String description;

    @NotBlank
    private RestaurantStatus restaurantStatus;


//    @NotBlank
    private String openTime;

//    @NotBlank
    private String closeTime;


//    public String getId() {
//        return ownerId;
//    }
//
//    public void setId(String ownerId) {
//        this.ownerId = ownerId;
//    }


}
