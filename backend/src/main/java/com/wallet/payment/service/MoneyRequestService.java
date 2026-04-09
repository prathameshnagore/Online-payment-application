package com.wallet.payment.service;

import com.wallet.payment.dto.MoneyRequestDto;
import com.wallet.payment.entity.*;
import com.wallet.payment.repository.RequestRepository;
import com.wallet.payment.repository.TransactionRepository;
import com.wallet.payment.repository.UserRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class MoneyRequestService {

    private final RequestRepository requestRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final NotificationService notificationService;

    public MoneyRequestService(RequestRepository requestRepository, UserRepository userRepository,
            TransactionRepository transactionRepository, SimpMessagingTemplate messagingTemplate,
            NotificationService notificationService) {
        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.messagingTemplate = messagingTemplate;
        this.notificationService = notificationService;
    }

    @Transactional
    public Request sendRequest(User fromUser, MoneyRequestDto dto) {
        if (fromUser.getKycStatus() != KycStatus.APPROVED) {
            throw new RuntimeException("KYC verification required to request money");
        }

        User toUser = userRepository.findByUniqueUserId(dto.getReceiverUserId())
                .orElseThrow(() -> new RuntimeException("Recipient user not found"));

        if (fromUser.getId().equals(toUser.getId())) {
            throw new RuntimeException("Cannot request money from yourself");
        }

        if (dto.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Amount must be greater than zero");
        }

        Request request = new Request();
        request.setRequestFrom(fromUser);
        request.setRequestTo(toUser);
        request.setAmount(dto.getAmount());
        request.setStatus(RequestStatus.PENDING);
        request.setCreatedAt(LocalDateTime.now());

        Request savedRequest = requestRepository.save(request);

        // Notify Recipient
        notifyUser(toUser.getEmail(), fromUser.getName() + " requested \u20B9" + dto.getAmount() + " from you.");

        if (toUser.getExpoPushToken() != null && !toUser.getExpoPushToken().isEmpty()) {
            notificationService.sendPushNotification(
                    toUser.getExpoPushToken(),
                    "New Money Request! \u2757",
                    fromUser.getName() + " is requesting \u20B9" + dto.getAmount(),
                    null);
        }

        return savedRequest;
    }

    public List<Request> getPendingRequests(User user) {
        return requestRepository.findByRequestToAndStatus(user, RequestStatus.PENDING);
    }

    @Transactional
    public void acceptRequest(User acceptor, Long requestId) {
        if (acceptor.getKycStatus() != KycStatus.APPROVED) {
            throw new RuntimeException("KYC verification required to pay requests");
        }

        Request request = requestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        if (!request.getRequestTo().getId().equals(acceptor.getId())) {
            throw new RuntimeException("Unauthorized to accept this request");
        }

        if (request.getStatus() != RequestStatus.PENDING) {
            throw new RuntimeException("Request is already " + request.getStatus());
        }

        User requester = request.getRequestFrom();
        BigDecimal amount = request.getAmount();

        if (acceptor.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient balance");
        }

        // Process Transfer
        acceptor.setBalance(acceptor.getBalance().subtract(amount));
        requester.setBalance(requester.getBalance().add(amount));

        userRepository.save(acceptor);
        userRepository.save(requester);

        // Create transaction record
        Transaction transaction = new Transaction();
        transaction.setAmount(amount);
        transaction.setType(TransactionType.SEND);
        transaction.setSender(acceptor);
        transaction.setReceiver(requester);
        transaction.setDescription("Request accepted: " + requestId);
        transaction.setStatus(TransactionStatus.SUCCESS);
        transaction.setTimestamp(LocalDateTime.now());

        transactionRepository.save(transaction);

        // Update Request Status
        request.setStatus(RequestStatus.ACCEPTED);
        requestRepository.save(request);

        // Notify Requester
        notifyUser(requester.getEmail(), acceptor.getName() + " accepted your request of \u20B9" + amount);

        if (requester.getExpoPushToken() != null && !requester.getExpoPushToken().isEmpty()) {
            notificationService.sendPushNotification(
                    requester.getExpoPushToken(),
                    "Request Accepted! \u2705",
                    acceptor.getName() + " sent you \u20B9" + amount,
                    null);
        }
    }

    @Transactional
    public void rejectRequest(User rejector, Long requestId) {
        Request request = requestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        if (!request.getRequestTo().getId().equals(rejector.getId())) {
            throw new RuntimeException("Unauthorized to reject this request");
        }

        if (request.getStatus() != RequestStatus.PENDING) {
            throw new RuntimeException("Request is already " + request.getStatus());
        }

        request.setStatus(RequestStatus.REJECTED);
        requestRepository.save(request);

        // Notify Requester
        notifyUser(request.getRequestFrom().getEmail(),
                rejector.getName() + " rejected your request of \u20B9" + request.getAmount());
    }

    private void notifyUser(String userEmail, String message) {
        messagingTemplate.convertAndSendToUser(
                userEmail,
                "/queue/notifications",
                message);
    }
}
