package com.wallet.payment.controller;

import com.wallet.payment.dto.ApiResponse;
import com.wallet.payment.dto.KycRequest;
import com.wallet.payment.entity.KycDetail;
import com.wallet.payment.entity.User;
import com.wallet.payment.service.KycService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
public class KycController {

    private final KycService kycService;

    public KycController(KycService kycService) {
        this.kycService = kycService;
    }

    @PostMapping("/api/users/kyc/submit")
    public ResponseEntity<ApiResponse<KycDetail>> submitKyc(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody KycRequest request) {
        KycDetail kycDetail = kycService.submitKyc(user, request);
        return ResponseEntity.ok(new ApiResponse<>(true, "KYC submitted successfully", kycDetail));
    }

    @GetMapping("/api/users/kyc/status")
    public ResponseEntity<ApiResponse<KycDetail>> getKycStatusUsers(@AuthenticationPrincipal User user) {
        try {
            KycDetail kycDetail = kycService.getKycStatus(user);
            return ResponseEntity.ok(new ApiResponse<>(true, "KYC status retrieved", kycDetail));
        } catch (Exception e) {
            return ResponseEntity
                    .ok(new ApiResponse<>(false, "No KYC details found. Please submit your documents.", null));
        }
    }

    @GetMapping("/api/kyc/status")
    public ResponseEntity<ApiResponse<KycDetail>> getKycStatus(@AuthenticationPrincipal User user) {
        try {
            KycDetail kycDetail = kycService.getKycStatus(user);
            return ResponseEntity.ok(new ApiResponse<>(true, "KYC status retrieved", kycDetail));
        } catch (Exception e) {
            return ResponseEntity
                    .ok(new ApiResponse<>(false, "No KYC details found. Please submit your documents.", null));
        }
    }
}
