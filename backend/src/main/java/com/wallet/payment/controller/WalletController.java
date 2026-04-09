package com.wallet.payment.controller;

import com.razorpay.RazorpayException;
import com.wallet.payment.dto.AddMoneyRequest;
import com.wallet.payment.dto.GlobalResponse;
import com.wallet.payment.dto.TransferRequest;
import com.wallet.payment.dto.UserDto;
import com.wallet.payment.entity.Transaction;
import com.wallet.payment.service.WalletService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wallet")
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;

    @GetMapping("/profile")
    public ResponseEntity<GlobalResponse<UserDto>> getProfile() {
        return ResponseEntity.ok(
                new GlobalResponse<>(true, "Profile fetched", walletService.getUserProfile())
        );
    }

    @PostMapping("/transfer")
    public ResponseEntity<GlobalResponse<String>> transferMoney(@RequestBody TransferRequest request) {
        walletService.transferMoney(request);
        return ResponseEntity.ok(
                new GlobalResponse<>(true, "Transfer successful", null)
        );
    }

    @PostMapping("/create-order")
    public ResponseEntity<GlobalResponse<Map<String, Object>>> createOrder(@RequestParam BigDecimal amount) throws RazorpayException {
        return ResponseEntity.ok(
                new GlobalResponse<>(true, "Order created", walletService.createRazorpayOrder(amount))
        );
    }

    @PostMapping("/verify-payment")
    public ResponseEntity<GlobalResponse<String>> verifyPayment(@RequestBody AddMoneyRequest request) {
        walletService.verifyAndAddMoney(request);
        return ResponseEntity.ok(
                new GlobalResponse<>(true, "Money added to wallet successfully", null)
        );
    }

    @GetMapping("/transactions")
    public ResponseEntity<GlobalResponse<List<Transaction>>> getTransactions() {
        return ResponseEntity.ok(
                new GlobalResponse<>(true, "Transactions fetched", walletService.getTransactionHistory())
        );
    }
}
