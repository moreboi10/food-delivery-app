package in.sanketmore.delivery.app.api.auth.service;

import in.sanketmore.delivery.app.api.user.entity.UserEntity;
import in.sanketmore.delivery.app.api.user.repository.UserRepository;
import in.sanketmore.delivery.app.api.auth.entity.PasswordResetToken;
import in.sanketmore.delivery.app.api.auth.repository.PasswordResetTokenRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PasswordResetServiceTest {

    private static final String EMAIL = "person@foodies.com";

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Test
    void createsTokenOnlyForExistingAccount() {
        PasswordResetService service = new PasswordResetService(
                userRepository, passwordResetTokenRepository, passwordEncoder);
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.empty());

        assertThat(service.createResetToken(EMAIL)).isEmpty();
    }

    @Test
    void createsAndPersistsSixDigitTokenWithFifteenMinuteExpiry() {
        PasswordResetService service = new PasswordResetService(
                userRepository, passwordResetTokenRepository, passwordEncoder);
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(UserEntity.builder().email(EMAIL).build()));

        String token = service.createResetToken(EMAIL).orElseThrow();

        assertThat(token).matches("\\d{6}");
        org.mockito.ArgumentCaptor<PasswordResetToken> captor =
                org.mockito.ArgumentCaptor.forClass(PasswordResetToken.class);
        verify(passwordResetTokenRepository).deleteByEmail(EMAIL);
        verify(passwordResetTokenRepository).save(captor.capture());
        assertThat(captor.getValue().getEmail()).isEqualTo(EMAIL);
        assertThat(captor.getValue().getToken()).isEqualTo(token);
        assertThat(captor.getValue().getExpiresAt())
                .isAfter(Instant.now())
                .isBefore(Instant.now().plus(15, ChronoUnit.MINUTES).plusSeconds(1));
    }

    @Test
    void resetTokenUpdatesPasswordAndCanOnlyBeUsedOnce() {
        PasswordResetService service = new PasswordResetService(
                userRepository, passwordResetTokenRepository, passwordEncoder);
        UserEntity user = UserEntity.builder().email(EMAIL).password("old-hash").build();
        String token = "012345";
        when(passwordResetTokenRepository.findByEmailAndToken(EMAIL, token))
                .thenReturn(
                        Optional.of(PasswordResetToken.builder()
                                .email(EMAIL)
                                .token(token)
                                .expiresAt(Instant.now().plus(15, ChronoUnit.MINUTES))
                                .build()),
                        Optional.empty());
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(user));
        when(passwordEncoder.encode("NewPass@123")).thenReturn("new-hash");
        when(userRepository.save(user)).thenReturn(user);

        assertThat(service.resetPassword(EMAIL, token, "NewPass@123")).isTrue();
        assertThat(user.getPassword()).isEqualTo("new-hash");
        assertThat(service.resetPassword(EMAIL, token, "NewPass@123")).isFalse();
        verify(userRepository, times(1)).save(user);
        verify(passwordResetTokenRepository).deleteByEmail(EMAIL);
    }

    @Test
    void rejectsAndDeletesExpiredTokens() {
        PasswordResetService service = new PasswordResetService(
                userRepository, passwordResetTokenRepository, passwordEncoder);
        when(passwordResetTokenRepository.findByEmailAndToken(EMAIL, "012345"))
                .thenReturn(Optional.of(PasswordResetToken.builder()
                        .email(EMAIL)
                        .token("012345")
                        .expiresAt(Instant.now().minusSeconds(1))
                        .build()));

        assertThat(service.resetPassword(EMAIL, "012345", "NewPass@123")).isFalse();
        verify(passwordResetTokenRepository).deleteByEmail(EMAIL);
        verifyNoInteractions(userRepository, passwordEncoder);
    }

}
