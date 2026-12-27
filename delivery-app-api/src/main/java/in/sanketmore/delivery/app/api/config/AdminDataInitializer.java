package in.sanketmore.delivery.app.api.config;

import in.sanketmore.delivery.app.api.user.entity.Roles;
import in.sanketmore.delivery.app.api.user.entity.UserEntity;
import in.sanketmore.delivery.app.api.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminDataInitializer implements CommandLineRunner {

    private static final String ADMIN_EMAIL = "admin@foodies.com";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${FOODIES_ADMIN_INITIAL_PASSWORD:Admin@123}")
    private String initialPassword;

    @Override
    public void run(String... args) {
        if (userRepository.findByEmail(ADMIN_EMAIL).isEmpty()) {
            if (initialPassword == null || initialPassword.isBlank()) {
                throw new IllegalStateException(
                        "Set FOODIES_ADMIN_INITIAL_PASSWORD before seeding the admin account.");
            }
            UserEntity admin = UserEntity.builder()
                    .name("Super Admin")
                    .email(ADMIN_EMAIL)
                    .contact(9999999999L)
                    .role(Roles.ADMIN)
                    .password(passwordEncoder.encode(initialPassword))
                    .build();
            userRepository.save(admin);
            System.out.println("Seeded Foodies admin account: " + ADMIN_EMAIL);
        }
    }
}
