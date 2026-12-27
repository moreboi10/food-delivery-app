package in.sanketmore.delivery.app.api.auth.repository;

import in.sanketmore.delivery.app.api.auth.entity.PasswordResetToken;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PasswordResetTokenRepository extends MongoRepository<PasswordResetToken, String> {

    Optional<PasswordResetToken> findByEmailAndToken(String email, String token);

    void deleteByEmail(String email);
}
