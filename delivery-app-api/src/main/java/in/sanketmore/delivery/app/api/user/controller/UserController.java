
package in.sanketmore.delivery.app.api.user.controller;

import in.sanketmore.delivery.app.api.user.dto.UserRequest;
import in.sanketmore.delivery.app.api.user.dto.UserResponse;
import in.sanketmore.delivery.app.api.user.dto.UserUpdateResponse;
import in.sanketmore.delivery.app.api.user.service.UserService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Tag(name = "User API's")
public class UserController {

    private final UserService userService;

    @GetMapping
    public List<UserResponse> getAllUsers() {
        return userService.getAllUsers();
    }

    // Get currently logged-in user
    @GetMapping("/me")
    public UserResponse getCurrentUser() {
        return userService.getCurrentUser();
    }

    // Update currently logged-in user
    @PutMapping("/me")
    public UserUpdateResponse updateUser(@RequestBody UserRequest request) {
        return userService.updateUser(request);
    }

    // Delete currently logged-in user
    @DeleteMapping("/me")
    @ResponseStatus(HttpStatus.OK)
    public UserResponse deleteUser() {
        return userService.deleteUser();
    }
}
