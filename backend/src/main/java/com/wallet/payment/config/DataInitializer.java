package com.wallet.payment.config;

import com.wallet.payment.entity.Role;
import com.wallet.payment.entity.User;
import com.wallet.payment.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            String adminEmail = "prathamesh20@gmail.com";
            if (!userRepository.existsByEmail(adminEmail)) {
                User admin = User.builder()
                        .name("Admin")
                        .email(adminEmail)
                        .password(passwordEncoder.encode("Pnagore@12"))
                        .role(Role.ADMIN)
                        .balance(BigDecimal.ZERO)
                        .uniqueUserId("ADMIN001")
                        .build();
                userRepository.save(admin);
                System.out.println("Admin user created: " + adminEmail);
            }
        };
    }
}
