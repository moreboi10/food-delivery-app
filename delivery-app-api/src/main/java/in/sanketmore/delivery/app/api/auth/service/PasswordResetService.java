package in.sanketmore.delivery.app.api.auth.service;

import in.sanketmore.delivery.app.api.user.entity.UserEntity;
import in.sanketmore.delivery.app.api.user.repository.UserRepository;
import in.sanketmore.delivery.app.api.auth.entity.PasswordResetToken;
import in.sanketmore.delivery.app.api.auth.repository.PasswordResetTokenRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

@Service
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom secureRandom = new SecureRandom();

    public PasswordResetService(
            UserRepository userRepository,
            PasswordResetTokenRepository passwordResetTokenRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public synchronized Optional<String> createResetToken(String email) {
        if (email == null || userRepository.findByEmail(email).isEmpty()) {
            return Optional.empty();
        }

        passwordResetTokenRepository.deleteByEmail(email);
        String token = String.format("%06d", secureRandom.nextInt(1_000_000));
        PasswordResetToken resetToken = PasswordResetToken.builder()
                .email(email)
                .token(token)
                .expiresAt(Instant.now().plus(15, ChronoUnit.MINUTES))
                .build();
        passwordResetTokenRepository.save(resetToken);
        return Optional.of(token);
    }

    public synchronized boolean resetPassword(String email, String token, String newPassword) {
        if (email == null || token == null || newPassword == null) {
            return false;
        }

        Optional<PasswordResetToken> storedToken =
                passwordResetTokenRepository.findByEmailAndToken(email, token);
        if (storedToken.isEmpty()) {
            return false;
        }
        PasswordResetToken resetToken = storedToken.get();
        if (resetToken.getExpiresAt() == null || !resetToken.getExpiresAt().isAfter(Instant.now())) {
            passwordResetTokenRepository.deleteByEmail(email);
            return false;
        }

        Optional<UserEntity> user = userRepository.findByEmail(email);
        if (user.isEmpty()) {
            passwordResetTokenRepository.deleteByEmail(email);
            return false;
        }

        UserEntity account = user.get();
        account.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(account);
        passwordResetTokenRepository.deleteByEmail(email);
        return true;
    }
}
