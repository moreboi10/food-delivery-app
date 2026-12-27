package in.sanketmore.delivery.app.api.user.dto;


import in.sanketmore.delivery.app.api.user.entity.Roles;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@Builder
@NoArgsConstructor
public class UserRequest {

    private String name;
    private String email;
    private Roles role;
    private long contact;
    private String password;

}
