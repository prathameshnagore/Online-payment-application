package com.wallet.payment.controller;

import com.wallet.payment.dto.GlobalResponse;
import com.wallet.payment.dto.MoneyRequestDto;
import com.wallet.payment.entity.Request;
import com.wallet.payment.entity.User;
import com.wallet.payment.service.MoneyRequestService;
import com.wallet.payment.service.WalletService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
public class MoneyRequestController {

    private final MoneyRequestService moneyRequestService;
    private final WalletService walletService;

    public MoneyRequestController(MoneyRequestService moneyRequestService, WalletService walletService) {
        this.moneyRequestService = moneyRequestService;
        this.walletService = walletService;
    }

    @PostMapping("/send")
    public ResponseEntity<GlobalResponse<Request>> sendRequest(@RequestBody MoneyRequestDto dto) {
        User user = walletService.getCurrentUser();
        Request request = moneyRequestService.sendRequest(user, dto);
        return ResponseEntity.ok(
                new GlobalResponse<>(true, "Request sent successfully", request));
    }

    @GetMapping("/pending")
    public ResponseEntity<GlobalResponse<List<Request>>> getPendingRequests() {
        User user = walletService.getCurrentUser();
        List<Request> pending = moneyRequestService.getPendingRequests(user);
        return ResponseEntity.ok(
                new GlobalResponse<>(true, "Pending requests fetched", pending));
    }

    @PostMapping("/accept/{id}")
    public ResponseEntity<GlobalResponse<String>> acceptRequest(@PathVariable Long id) {
        User user = walletService.getCurrentUser();
        moneyRequestService.acceptRequest(user, id);
        return ResponseEntity.ok(
                new GlobalResponse<>(true, "Request accepted and money transferred", null));
    }

    @PostMapping("/reject/{id}")
    public ResponseEntity<GlobalResponse<String>> rejectRequest(@PathVariable Long id) {
        User user = walletService.getCurrentUser();
        moneyRequestService.rejectRequest(user, id);
        return ResponseEntity.ok(
                new GlobalResponse<>(true, "Request rejected", null));
    }
}
