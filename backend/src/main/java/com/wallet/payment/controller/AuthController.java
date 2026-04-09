package com.wallet.payment.controller;

import com.wallet.payment.dto.AuthRequest;
import com.wallet.payment.dto.AuthResponse;
import com.wallet.payment.dto.GlobalResponse;
import com.wallet.payment.dto.RegisterRequest;
import com.wallet.payment.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<GlobalResponse<AuthResponse>> register(
            @RequestBody RegisterRequest request
    ) {
        return ResponseEntity.ok(
                new GlobalResponse<>(true, "Registration successful", authService.register(request))
        );
    }

    @PostMapping("/login")
    public ResponseEntity<GlobalResponse<AuthResponse>> authenticate(
            @RequestBody AuthRequest request
    ) {
        return ResponseEntity.ok(
                new GlobalResponse<>(true, "Login successful", authService.authenticate(request))
        );
    }
}
