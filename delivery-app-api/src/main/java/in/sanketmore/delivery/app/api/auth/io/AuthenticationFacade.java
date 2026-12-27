package in.sanketmore.delivery.app.api.auth.io;

import org.springframework.security.core.Authentication;

public interface AuthenticationFacade {

    Authentication getAuthentication();
}
