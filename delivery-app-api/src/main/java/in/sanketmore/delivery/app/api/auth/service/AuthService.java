package in.sanketmore.delivery.app.api.auth.service;

import in.sanketmore.delivery.app.api.user.dto.UserRequest;
import in.sanketmore.delivery.app.api.user.dto.UserResponse;

public interface AuthService {

    public UserResponse registerUser(UserRequest request);


}
