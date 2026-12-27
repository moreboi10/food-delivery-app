package in.sanketmore.delivery.app.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class DeliveryAppApiApplication {

	public static void main(String[] args) {
		SpringApplication.run(DeliveryAppApiApplication.class, args);
	}

}
