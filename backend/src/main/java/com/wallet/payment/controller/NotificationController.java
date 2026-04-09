package com.wallet.payment.controller;

import com.wallet.payment.dto.ApiResponse;
import com.wallet.payment.dto.PushTokenRequest;
import com.wallet.payment.entity.User;
import com.wallet.payment.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*", maxAge = 3600)
public class NotificationController {

    private final UserRepository userRepository;

    @Autowired
    public NotificationController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/token")
    public ResponseEntity<ApiResponse<String>> updatePushToken(
            @Valid @RequestBody PushTokenRequest request,
            Authentication authentication) {

        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setExpoPushToken(request.getToken());
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.success("Push token updated successfully"));
    }
}
