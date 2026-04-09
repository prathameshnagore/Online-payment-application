package com.wallet.payment.controller;

import com.wallet.payment.dto.GlobalResponse;
import com.wallet.payment.entity.LinkedBankAccount;
import com.wallet.payment.service.BankService;
import com.wallet.payment.dto.AdminKycActionRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/bank")
public class AdminBankController {

    private final BankService bankService;

    public AdminBankController(BankService bankService) {
        this.bankService = bankService;
    }

    @GetMapping("/pending")
    public ResponseEntity<GlobalResponse<List<LinkedBankAccount>>> getPendingBankAccounts() {
        List<LinkedBankAccount> pending = bankService.getPendingBankAccounts();
        return ResponseEntity.ok(new GlobalResponse<>(true, "Pending Bank Accounts retrieved", pending));
    }

    @GetMapping("/all")
    public ResponseEntity<GlobalResponse<List<LinkedBankAccount>>> getAllBankAccounts() {
        List<LinkedBankAccount> all = bankService.getAllBankAccounts();
        return ResponseEntity.ok(new GlobalResponse<>(true, "All Bank Accounts retrieved", all));
    }

    @PostMapping("/approve/{id}")
    public ResponseEntity<GlobalResponse<LinkedBankAccount>> approveBank(@PathVariable Long id) {
        try {
            LinkedBankAccount account = bankService.approveBankAccount(id);
            return ResponseEntity.ok(new GlobalResponse<>(true, "Bank Account approved successfully", account));
        } catch (Exception e) {
            return ResponseEntity.ok(new GlobalResponse<>(false, e.getMessage(), null));
        }
    }

    @PostMapping("/reject/{id}")
    public ResponseEntity<GlobalResponse<LinkedBankAccount>> rejectBank(
            @PathVariable Long id,
            @RequestBody AdminKycActionRequest request) {
        try {
            LinkedBankAccount account = bankService.rejectBankAccount(id, request.getRejectionReason());
            return ResponseEntity.ok(new GlobalResponse<>(true, "Bank Account rejected successfully", account));
        } catch (Exception e) {
            return ResponseEntity.ok(new GlobalResponse<>(false, e.getMessage(), null));
        }
    }
}
