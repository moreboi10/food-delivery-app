package in.sanketmore.delivery.app.api.auth.service;

import in.sanketmore.delivery.app.api.auth.io.AuthenticationFacade;
import in.sanketmore.delivery.app.api.user.dto.UserRequest;
import in.sanketmore.delivery.app.api.user.dto.UserResponse;
import in.sanketmore.delivery.app.api.user.entity.Roles;
import in.sanketmore.delivery.app.api.user.entity.UserEntity;
import in.sanketmore.delivery.app.api.user.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;

@Service
@AllArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository ;

    private final PasswordEncoder passwordEncoder ;

    private final AuthenticationFacade authenticationFacade ;

    @Override
    public UserResponse registerUser(UserRequest request) {
            UserEntity newUser = convertToEntity(request);
            newUser = userRepository.save(newUser);
            return convertToResponse(newUser);
    }


    private UserEntity convertToEntity(UserRequest userRequest) {
            return UserEntity.builder()
                    .name(userRequest.getName())
                    .email(userRequest.getEmail())
                    .role(determineUserRole(userRequest.getRole()))
                    .password(passwordEncoder.encode(userRequest.getPassword()))
                    .contact(userRequest.getContact())
                    .userOrders(new ArrayList<>())
                    .build();
    }

    private UserResponse convertToResponse(UserEntity registeredUser) {
        return UserResponse.builder()
                .id(registeredUser.getUserId())
                .name(registeredUser.getName())
                .email(registeredUser.getEmail())
                .role(determineUserRole(registeredUser.getRole()))
                .build();
    }

    private Roles determineUserRole(Roles role){

        return switch (role){
            case USER -> Roles.USER;
            case RESTAURANT -> Roles.RESTAURANT;
            case ADMIN -> Roles.ADMIN;
        };
    }
}
