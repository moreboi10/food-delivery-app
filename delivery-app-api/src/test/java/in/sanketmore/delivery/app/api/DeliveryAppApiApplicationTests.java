package in.sanketmore.delivery.app.api;

import in.sanketmore.delivery.app.api.config.AdminDataInitializer;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest(properties = {
		"spring.data.mongodb.uri=mongodb://localhost:27017/foodies_test",
		"jwt.secret.key=test-only-secret-key-with-at-least-32-characters",
		"aws.access.key=test-access-key",
		"aws.secret.key=test-secret-key",
		"razorpay.key.id=rzp_test_test-key",
		"razorpay.key.secret=test-secret"
})
class DeliveryAppApiApplicationTests {

	@MockitoBean
	private AdminDataInitializer adminDataInitializer;

	@Test
	void contextLoads() {
	}

}
