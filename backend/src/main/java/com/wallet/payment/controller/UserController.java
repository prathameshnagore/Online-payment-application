package com.wallet.payment.controller;

import com.wallet.payment.dto.ContactSyncRequest;
import com.wallet.payment.dto.GlobalResponse;
import com.wallet.payment.dto.UserDto;
import com.wallet.payment.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/sync-contacts")
    public ResponseEntity<GlobalResponse<List<UserDto>>> syncContacts(
            @RequestBody ContactSyncRequest request) {
        List<UserDto> matchedUsers = userService.syncContacts(request);
        return ResponseEntity.ok(
                new GlobalResponse<>(true, "Contacts synced successfully", matchedUsers));
    }
}
