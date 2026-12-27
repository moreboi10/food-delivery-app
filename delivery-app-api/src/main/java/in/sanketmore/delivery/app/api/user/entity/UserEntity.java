package in.sanketmore.delivery.app.api.user.entity;

import in.sanketmore.delivery.app.api.orders.entity.Order;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;
import java.util.UUID;

@Data
@AllArgsConstructor
@Builder
@NoArgsConstructor
@Document(collection = "users")
public class UserEntity {
    @Id
    private String userId ;

    @NotBlank
    @Size(min = 4 , max = 25)
    private String name;

    @NotBlank
    private Roles role;

    @NotBlank
    @Size(min = 10 , max = 10)
    private Long contact;

    @Email
    @NotBlank
    private String email;

    @NotBlank
    @Size(min = 6, max = 15)
    private String password;


    private List<Order> userOrders;
}
