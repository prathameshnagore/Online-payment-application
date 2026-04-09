package com.wallet.payment.controller;

import com.wallet.payment.dto.AdminKycActionRequest;
import com.wallet.payment.dto.ApiResponse;
import com.wallet.payment.entity.KycDetail;
import com.wallet.payment.entity.User;
import com.wallet.payment.service.KycService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/kyc")
public class AdminKycController {

    private final KycService kycService;

    public AdminKycController(KycService kycService) {
        this.kycService = kycService;
    }

    @GetMapping("/pending")
    public ResponseEntity<ApiResponse<List<KycDetail>>> getPendingKycRequests() {
        List<KycDetail> pending = kycService.getPendingKycRequests();
        return ResponseEntity.ok(new ApiResponse<>(true, "Pending KYC requests retrieved", pending));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<KycDetail>> getKycDetail(@PathVariable UUID id) {
        try {
            KycDetail kycDetail = kycService.getKycDetail(id);
            return ResponseEntity.ok(new ApiResponse<>(true, "KYC detail retrieved", kycDetail));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @PostMapping("/approve/{id}")
    public ResponseEntity<ApiResponse<KycDetail>> approveKyc(
            @PathVariable UUID id,
            @AuthenticationPrincipal User admin) {
        try {
            KycDetail kycDetail = kycService.approveKyc(id, admin);
            return ResponseEntity.ok(new ApiResponse<>(true, "KYC approved successfully", kycDetail));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @PostMapping("/reject/{id}")
    public ResponseEntity<ApiResponse<KycDetail>> rejectKyc(
            @PathVariable UUID id,
            @AuthenticationPrincipal User admin,
            @RequestBody AdminKycActionRequest request) {
        try {
            KycDetail kycDetail = kycService.rejectKyc(id, admin, request);
            return ResponseEntity.ok(new ApiResponse<>(true, "KYC rejected successfully", kycDetail));
        } catch (Exception e) {
            return ResponseEntity.ok(new ApiResponse<>(false, e.getMessage(), null));
        }
    }

    @GetMapping("/export")
    public ResponseEntity<String> exportKycToCsv() {
        try {
            // Re-using the getPendingKycRequests method, but for a real app we might want
            // all requests
            List<KycDetail> allKyc = kycService.getPendingKycRequests();

            StringWriter sw = new StringWriter();
            PrintWriter pw = new PrintWriter(sw);

            // CSV Header
            pw.println("ID,User Name,User Email,Aadhaar Number,PAN Number,Status,Submitted At,Rejection Reason");

            // CSV Data
            for (KycDetail kyc : allKyc) {
                pw.printf("%s,%s,%s,%s,%s,%s,%s,%s\n",
                        kyc.getId(),
                        formatCsvField(kyc.getUser() != null ? kyc.getUser().getName() : ""),
                        formatCsvField(kyc.getUser() != null ? kyc.getUser().getEmail() : ""),
                        formatCsvField(kyc.getAadhaarNumber()),
                        formatCsvField(kyc.getPanNumber()),
                        kyc.getStatus(),
                        kyc.getSubmittedAt(),
                        formatCsvField(kyc.getRejectionReason() != null ? kyc.getRejectionReason() : ""));
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setContentDispositionFormData("attachment", "kyc_exports.csv");
            headers.setContentType(MediaType.parseMediaType("text/csv"));

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(sw.toString());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error exporting to CSV: " + e.getMessage());
        }
    }

    private String formatCsvField(String field) {
        if (field == null) {
            return "";
        }
        String formatted = field.replace("\"", "\"\"");
        if (formatted.contains(",") || formatted.contains("\"") || formatted.contains("\n")) {
            return "\"" + formatted + "\"";
        }
        return formatted;
    }
}
