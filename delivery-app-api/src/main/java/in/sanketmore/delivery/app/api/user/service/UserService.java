package in.sanketmore.delivery.app.api.user.service;

import in.sanketmore.delivery.app.api.user.dto.UserRequest;
import in.sanketmore.delivery.app.api.user.dto.UserResponse;
import in.sanketmore.delivery.app.api.user.dto.UserUpdateResponse;
import in.sanketmore.delivery.app.api.user.entity.UserEntity;

import java.util.List;

public interface UserService {

     public UserUpdateResponse updateUser(UserRequest request);

     public UserResponse deleteUser();

     public UserResponse getCurrentUser();

     public List<UserResponse> getAllUsers();

}
