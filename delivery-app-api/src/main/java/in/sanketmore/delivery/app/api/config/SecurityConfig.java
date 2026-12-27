package in.sanketmore.delivery.app.api.config;

import in.sanketmore.delivery.app.api.filters.JwtAuthenticateFilter;
import lombok.AllArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

import java.util.List;

@EnableWebSecurity
@Configuration
@AllArgsConstructor
public class SecurityConfig {

    private final UserDetailsService userDetailsService;
    private final JwtAuthenticateFilter jwtAuthenticateFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(
                                "/api/v1/auth/register",
                                "/api/v1/auth/login",
                                "/api/v1/auth/forgot-password",
                                "/api/v1/auth/reset-password",
                                "/swagger-ui/**",
                                "/swagger-ui/index.html",
                                "/v3/api-docs/**"
                        ).permitAll()
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/api/v1/cart", "/api/v1/cart/**")
                        .hasRole("USER")
                        .requestMatchers(HttpMethod.GET, "/api/v1/orders/restaurant/**")
                        .hasAnyRole("RESTAURANT", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/v1/orders/all")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/v1/orders")
                        .hasRole("USER")
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/orders",
                                "/api/v1/orders/create",
                                "/api/v1/orders/verify"
                        )
                        .hasRole("USER")
                        .requestMatchers(HttpMethod.PATCH, "/api/v1/orders/status/**")
                        .hasAnyRole("RESTAURANT", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/orders/**")
                        .hasAnyRole("USER", "RESTAURANT", "ADMIN")
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/foods",
                                "/api/v1/foods/**"
                        )
                        .permitAll()
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/foods",
                                "/api/v1/foods/**"
                        )
                        .hasAnyRole("RESTAURANT", "ADMIN")
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/v1/foods",
                                "/api/v1/foods/**"
                        )
                        .hasAnyRole("RESTAURANT", "ADMIN")
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/restaurants",
                                "/api/v1/restaurants/**"
                        )
                        .hasAnyRole("USER", "RESTAURANT", "ADMIN")
                        .requestMatchers("/api/v1/restaurants", "/api/v1/restaurants/**")
                        .hasAnyRole("RESTAURANT", "ADMIN")
                        .requestMatchers("/api/v1/users/me")
                        .hasAnyRole("USER", "RESTAURANT", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/v1/users")
                        .hasRole("ADMIN")
                        .requestMatchers("/api/v1/users/**")
                        .hasAnyRole("USER", "ADMIN")
                        .requestMatchers("/api/v1/orders/**").authenticated()
                        .anyRequest().authenticated()
                )
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .addFilterBefore(
                        jwtAuthenticateFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsFilter corsFilter() {
        return new CorsFilter(corsConfigurationSource());
    }

    private UrlBasedCorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(
                "http://localhost:5173",
                "http://localhost:5174",
                "https://foodies-one-bay.vercel.app",
                "https://foodies-adminpanel-xi.vercel.app"
        ));
        config.setAllowedMethods(List.of(
                "GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"
        ));
        config.setAllowedHeaders(List.of(
                "Authorization", "Cache-Control", "Content-Type"
        ));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public AuthenticationManager authenticationManager() {
        DaoAuthenticationProvider authenticationProvider = new DaoAuthenticationProvider();
        authenticationProvider.setUserDetailsService(userDetailsService);
        authenticationProvider.setPasswordEncoder(passwordEncoder());
        return new ProviderManager(authenticationProvider);
    }
}
