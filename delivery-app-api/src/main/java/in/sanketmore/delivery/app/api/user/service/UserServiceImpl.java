package in.sanketmore.delivery.app.api.user.service;

import in.sanketmore.delivery.app.api.exceptionhandler.UserHasRestaurantStillLinkedToHimException;
import in.sanketmore.delivery.app.api.exceptionhandler.UserNotFoundException;
import in.sanketmore.delivery.app.api.exceptionhandler.UserOrdersPending;
import in.sanketmore.delivery.app.api.restaurant.Repository.RestaurantRepository;
import in.sanketmore.delivery.app.api.restaurant.entity.Restaurant;
import in.sanketmore.delivery.app.api.restaurant.entity.RestaurantStatus;
import in.sanketmore.delivery.app.api.user.dto.UserUpdateResponse;
import in.sanketmore.delivery.app.api.user.entity.Roles;
import in.sanketmore.delivery.app.api.user.entity.UserEntity;
import in.sanketmore.delivery.app.api.user.dto.UserRequest;
import in.sanketmore.delivery.app.api.user.dto.UserResponse;
import in.sanketmore.delivery.app.api.user.repository.UserRepository;
import in.sanketmore.delivery.app.api.auth.io.AuthenticationFacade;
import in.sanketmore.delivery.app.api.util.JwtUtil;
import lombok.AllArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;


@Service
@AllArgsConstructor
public class UserServiceImpl implements UserService {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final AuthenticationFacade auth;
    private final PasswordEncoder passwordEncoder ;
    private final UserRepository userRepo;
    private final RestaurantRepository restaurantRepo;
    private final UserDetailsService userDetailsService;

    @Override
    public UserUpdateResponse updateUser(UserRequest request) {
        if(!verifyUser()) {
            throw new UserNotFoundException("User Not Found !!");
        }
        UserEntity oldUser = getLoggedInUser();
        oldUser.setEmail(request.getEmail());
        oldUser.setName(request.getName());
        oldUser.setContact(request.getContact());
        userRepo.save(oldUser);
        String newJwtToken = generateNewJwtToken(oldUser);
        return UserUpdateResponse.builder()
                .user(convertToResponse(oldUser))
                .token(newJwtToken)
                .build();
        }

    @Override
    public UserResponse deleteUser() {

        UserEntity currentUser = getLoggedInUser();

        if (verifyPendingOrders()) {
            throw new UserOrdersPending(
                    "Your account has pending orders !!"
            );
        }

        if (verifyUserDelete()) {
            throw new UserHasRestaurantStillLinkedToHimException(
                    "Your Restaurant is Still active!"
            );
        }

        UserResponse response = convertToResponse(currentUser);

        userRepo.delete(currentUser);

        return response;
    }

    @Override
    public UserResponse getCurrentUser() {
        return convertToResponse(getLoggedInUser());
    }

    @Override
    public List<UserResponse> getAllUsers() {
        return userRepo.findAll().stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    private boolean verifyUser() {
        getLoggedInUser();
        return true;
    }


    private Boolean verifyAdmin() {
        UserEntity loggedInUser = getLoggedInUser();
        if (loggedInUser == null){
            return false;
        }
        return loggedInUser.getRole().equals(Roles.ADMIN);
    }

    public UserEntity getLoggedInUser(){
        String currentUser = auth.getAuthentication().getName();
        return userRepo.findByEmail(currentUser)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
    }

    private UserEntity convertToEntity(UserRequest userRequest) {
        return UserEntity.builder()
                .email(userRequest.getEmail())
                .password(passwordEncoder.encode(userRequest.getPassword()))
                .name(userRequest.getName())
                .contact(userRequest.getContact())
                .build();
    }

    private UserResponse convertToResponse(UserEntity registeredUser) {
        return UserResponse.builder()
                .id(registeredUser.getUserId())
                .name(registeredUser.getName())
                .contact(registeredUser.getContact())
                .email(registeredUser.getEmail())
                .role(registeredUser.getRole())
                .userOrders(registeredUser.getUserOrders())
                .build();
    }

    private Boolean verifyPendingOrders() {
        UserEntity currentUser = getLoggedInUser();

        if (currentUser.getUserOrders().isEmpty()) {
            return false;
        }
        return true;
    }

    private Boolean verifyUserDelete() {

        UserEntity currentUser = getLoggedInUser();

        if (!currentUser.getRole().equals(Roles.RESTAURANT)) {
            return false;
        }

        Restaurant restaurant =
                restaurantRepo.findByOwnerId(currentUser.getUserId()).orElseThrow(() -> new UserNotFoundException("User not found"));

        if (restaurant == null) {
            return false;
        }

        return !restaurant.getRestaurantStatus()
                .equals(RestaurantStatus.PERMANENTLY_CLOSED);
    }


    private String generateNewJwtToken(UserEntity user) {

        UserDetails userDetails =
                userDetailsService.loadUserByUsername(user.getEmail());

        return jwtUtil.generateToken(userDetails);
    }
}
