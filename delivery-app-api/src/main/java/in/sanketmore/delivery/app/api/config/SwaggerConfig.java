package in.sanketmore.delivery.app.api.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;
import io.swagger.v3.oas.models.tags.Tag;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Arrays;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI myCustomConfig(){
        return new OpenAPI().info(
                new Info().title("Delivery App Api's")
                        .description("By Sanket")
        )
                .servers(Arrays.asList(new Server().url("http://localhost:8080").description("local"),
                        new Server().url("http://localhost:8081").description("Live")))
                .tags(Arrays.asList(
                        new Tag().name("Auth API's"),
                        new Tag().name("User API's"),
                        new Tag().name("Restaurant API's"),
                        new Tag().name("Food API's"),
                        new Tag().name("Cart API's"),
                        new Tag().name("Order API's"),
                        new Tag().name("Payment API's")
                ))
        ;

    }
}
