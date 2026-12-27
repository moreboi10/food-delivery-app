package in.sanketmore.delivery.app.api.auth.controller;


import in.sanketmore.delivery.app.api.auth.dto.AuthenticationRequest;
import in.sanketmore.delivery.app.api.auth.dto.AuthenticationResponse;
import in.sanketmore.delivery.app.api.auth.dto.ForgotPasswordRequest;
import in.sanketmore.delivery.app.api.auth.dto.ResetPasswordRequest;
import in.sanketmore.delivery.app.api.auth.io.AppUserDetailsService;
import in.sanketmore.delivery.app.api.auth.service.AuthService;
import in.sanketmore.delivery.app.api.auth.service.PasswordResetService;
import in.sanketmore.delivery.app.api.user.dto.UserRequest;
import in.sanketmore.delivery.app.api.user.dto.UserResponse;
import in.sanketmore.delivery.app.api.util.JwtUtil;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/auth/")
@AllArgsConstructor
@Tag(name = "Auth API's")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final AuthenticationManager  authenticationManager;
    private final JwtUtil jwtUtil;
    private final AppUserDetailsService userDetailsService;
    private final AuthService authService;
    private final PasswordResetService passwordResetService;

    @PostMapping("/login")
    public AuthenticationResponse login(@RequestBody AuthenticationRequest request) {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
            final UserDetails userDetails =  userDetailsService.loadUserByUsername(request.getEmail());
            final String jwtToken = jwtUtil.generateToken(userDetails);
            return new AuthenticationResponse(request.getEmail(), jwtToken);
    }


    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@RequestBody UserRequest request) {
        UserResponse response = authService.registerUser(request);
        return response;
    }

    @PostMapping("forgot-password")
    public Map<String, String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        Optional<String> resetToken = passwordResetService.createResetToken(request.email());
        String token = resetToken.orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "No account found for that email."));
        log.info("RESET OTP for {}: {}", request.email(), token);
        return Map.of("message", "Reset code generated. Check server logs/email.");
    }

    @PostMapping("reset-password")
    public Map<String, String> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        if (!passwordResetService.resetPassword(request.email(), request.token(), request.newPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired reset token.");
        }
        return Map.of("message", "Password reset successfully.");
    }
}
