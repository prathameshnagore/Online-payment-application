package com.wallet.payment.controller;

import com.wallet.payment.dto.GlobalResponse;
import com.wallet.payment.dto.UserDto;
import com.wallet.payment.service.UserService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final UserService userService;

    public AdminUserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/all")
    public ResponseEntity<GlobalResponse<List<UserDto>>> getAllUsers() {
        try {
            List<UserDto> users = userService.getAllUsers();
            return ResponseEntity.ok(new GlobalResponse<>(true, "All users retrieved successfully", users));
        } catch (Exception e) {
            return ResponseEntity.ok(new GlobalResponse<>(false, e.getMessage(), null));
        }
    }

    @PostMapping("/{id}/block")
    public ResponseEntity<GlobalResponse<UserDto>> blockUser(@PathVariable Long id) {
        try {
            UserDto user = userService.blockUser(id);
            return ResponseEntity.ok(new GlobalResponse<>(true, "User blocked successfully", user));
        } catch (Exception e) {
            return ResponseEntity.ok(new GlobalResponse<>(false, e.getMessage(), null));
        }
    }

    @PostMapping("/{id}/unblock")
    public ResponseEntity<GlobalResponse<UserDto>> unblockUser(@PathVariable Long id) {
        try {
            userService.unblockUser(id);
            return ResponseEntity.ok(new GlobalResponse<>(true, "User unblocked successfully", null));
        } catch (Exception e) {
            return ResponseEntity.ok(new GlobalResponse<>(false, e.getMessage(), null));
        }
    }

    @GetMapping("/export")
    public ResponseEntity<String> exportUsersToCsv() {
        try {
            List<UserDto> users = userService.getAllUsers();

            StringWriter sw = new StringWriter();
            PrintWriter pw = new PrintWriter(sw);

            // CSV Header
            pw.println("User ID,Name,Email,Mobile Number,Role,KYC Status,Is Blocked");

            // CSV Data
            for (UserDto user : users) {
                pw.printf("%s,%s,%s,%s,%s,%s,%s\n",
                        user.getId(),
                        formatCsvField(user.getName()),
                        formatCsvField(user.getEmail()),
                        formatCsvField(user.getPhone()),
                        "USER",
                        formatCsvField(user.getKycStatus() != null ? user.getKycStatus().name() : "PENDING"),
                        user.isBlocked());
            }
            HttpHeaders headers = new HttpHeaders();
            headers.setContentDispositionFormData("attachment", "users_export.csv");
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
