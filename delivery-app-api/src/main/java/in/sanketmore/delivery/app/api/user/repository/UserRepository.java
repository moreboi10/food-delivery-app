package in.sanketmore.delivery.app.api.user.repository;

import in.sanketmore.delivery.app.api.user.entity.UserEntity;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends MongoRepository<UserEntity,String> {
    Optional<UserEntity> findByEmail(String email);
    UserEntity findByName(String name);
}
