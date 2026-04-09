package com.wallet.payment.controller;

import com.wallet.payment.dto.BankAccountDto;
import com.wallet.payment.dto.BankAccountRequest;
import com.wallet.payment.dto.WithdrawRequest;
import com.wallet.payment.dto.GlobalResponse;
import com.wallet.payment.service.BankService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bank")
public class BankController {

    private final BankService bankService;

    public BankController(BankService bankService) {
        this.bankService = bankService;
    }

    @PostMapping("/link")
    public ResponseEntity<GlobalResponse<BankAccountDto>> linkBankAccount(
            @RequestAttribute("uniqueUserId") String uniqueUserId,
            @RequestBody BankAccountRequest request) {

        BankAccountDto account = bankService.linkBankAccount(uniqueUserId, request);
        return ResponseEntity.ok(new GlobalResponse<>(true, "Bank account linked successfully", account));
    }

    @GetMapping("/accounts")
    public ResponseEntity<GlobalResponse<List<BankAccountDto>>> getLinkedAccounts(
            @RequestAttribute("uniqueUserId") String uniqueUserId) {

        List<BankAccountDto> accounts = bankService.getLinkedAccounts(uniqueUserId);
        return ResponseEntity.ok(new GlobalResponse<>(true, "Linked accounts retrieved", accounts));
    }

    @PostMapping("/withdraw")
    public ResponseEntity<GlobalResponse<String>> withdrawToBank(
            @RequestAttribute("uniqueUserId") String uniqueUserId,
            @RequestBody WithdrawRequest request) {

        bankService.withdrawToBank(uniqueUserId, request);
        return ResponseEntity
                .ok(new GlobalResponse<>(true, "Withdrawal successful. Funds will reach your bank shortly.", null));
    }
}
