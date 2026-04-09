package com.wallet.payment.service;

import com.wallet.payment.dto.ContactSyncRequest;
import com.wallet.payment.dto.UserDto;
import com.wallet.payment.entity.User;
import com.wallet.payment.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<UserDto> syncContacts(ContactSyncRequest request) {
        if (request == null || request.getPhoneNumbers() == null || request.getPhoneNumbers().isEmpty()) {
            return List.of();
        }

        // Clean phone numbers (remove spaces, dashes, etc.) - basic sanitization
        List<String> cleanedNumbers = request.getPhoneNumbers().stream()
                .map(phone -> phone.replaceAll("[^0-9+]", ""))
                .filter(phone -> !phone.isEmpty())
                .collect(Collectors.toList());

        List<User> matchingUsers = userRepository.findByPhoneIn(cleanedNumbers);

        return matchingUsers.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private UserDto mapToDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .uniqueUserId(user.getUniqueUserId())
                .kycStatus(user.getKycStatus())
                .isBlocked(user.isBlocked())
                .build();
    }

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public UserDto blockUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setBlocked(true);
        userRepository.save(user);
        return mapToDto(user);
    }

    public UserDto unblockUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setBlocked(false);
        userRepository.save(user);
        return mapToDto(user);
    }
}
