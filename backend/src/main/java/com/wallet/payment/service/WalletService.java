package com.wallet.payment.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.wallet.payment.dto.AddMoneyRequest;
import com.wallet.payment.dto.TransferRequest;
import com.wallet.payment.dto.UserDto;
import com.wallet.payment.entity.Transaction;
import com.wallet.payment.entity.TransactionType;
import com.wallet.payment.entity.TransactionStatus;
import com.wallet.payment.entity.User;
import com.wallet.payment.repository.TransactionRepository;
import com.wallet.payment.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class WalletService {

    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final NotificationService notificationService;

    public WalletService(UserRepository userRepository, TransactionRepository transactionRepository,
            SimpMessagingTemplate messagingTemplate, NotificationService notificationService) {
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.messagingTemplate = messagingTemplate;
        this.notificationService = notificationService;
    }

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    private RazorpayClient razorpayClient;

    @PostConstruct
    public void init() throws RazorpayException {
        this.razorpayClient = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
    }

    public User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public UserDto getUserProfile() {
        User user = getCurrentUser();
        return mapToDto(user);
    }

    @Transactional
    public void transferMoney(TransferRequest request) {
        User sender = getCurrentUser();
        User receiver = userRepository.findByUniqueUserId(request.getReceiverUserId())
                .orElseThrow(() -> new RuntimeException("Receiver not found"));

        if (sender.getId().equals(receiver.getId())) {
            throw new RuntimeException("Cannot transfer to yourself");
        }

        if (request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Amount must be greater than zero");
        }

        if (sender.getKycStatus() != com.wallet.payment.entity.KycStatus.APPROVED) {
            throw new RuntimeException("KYC verification required for transfers");
        }

        if (sender.getBalance().compareTo(request.getAmount()) < 0) {
            throw new RuntimeException("Insufficient balance");
        }

        // Deduct from sender
        sender.setBalance(sender.getBalance().subtract(request.getAmount()));

        // Add to receiver
        receiver.setBalance(receiver.getBalance().add(request.getAmount()));

        // Create transaction record
        Transaction transaction = new Transaction();
        transaction.setAmount(request.getAmount());
        transaction.setType(TransactionType.SEND);
        transaction.setSender(sender);
        transaction.setReceiver(receiver);
        transaction.setDescription(request.getDescription());
        transaction.setStatus(TransactionStatus.SUCCESS);
        transaction.setTimestamp(java.time.LocalDateTime.now());

        userRepository.save(sender);
        userRepository.save(receiver);
        transactionRepository.save(transaction);

        // Notify Receiver via WebSocket
        notifyUser(receiver.getEmail(), "You received " + request.getAmount() + " from " + sender.getName());

        // Notify Receiver via Push Notification
        if (receiver.getExpoPushToken() != null && !receiver.getExpoPushToken().isEmpty()) {
            notificationService.sendPushNotification(
                    receiver.getExpoPushToken(),
                    "Money Received! \uD83D\uDCB0",
                    "You received \u20B9" + request.getAmount() + " from " + sender.getName(),
                    null);
        }
    }

    public Map<String, Object> createRazorpayOrder(BigDecimal amount) throws RazorpayException {
        JSONObject orderRequest = new JSONObject();
        // Razorpay expects amount in paise
        orderRequest.put("amount", amount.multiply(new BigDecimal(100)).intValue());
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", "txn_" + System.currentTimeMillis());

        Order order = razorpayClient.orders.create(orderRequest);

        Map<String, Object> response = new HashMap<>();
        response.put("orderId", order.get("id"));
        response.put("amount", amount);
        return response;
    }

    @Transactional
    public void verifyAndAddMoney(AddMoneyRequest request) {
        User user = getCurrentUser();

        // In a real application, you would verify the razorpay signature here
        // Using Utils.verifyPaymentSignature(...)

        user.setBalance(user.getBalance().add(request.getAmount()));
        userRepository.save(user);

        Transaction transaction = new Transaction();
        transaction.setAmount(request.getAmount());
        transaction.setType(TransactionType.ADD);
        transaction.setReceiver(user);
        transaction.setDescription("Added via Razorpay");
        transaction.setStatus(TransactionStatus.SUCCESS);
        transaction.setTimestamp(java.time.LocalDateTime.now());

        transactionRepository.save(transaction);
        notifyUser(user.getEmail(), "Successfully added " + request.getAmount() + " to your wallet");

        if (user.getExpoPushToken() != null && !user.getExpoPushToken().isEmpty()) {
            notificationService.sendPushNotification(
                    user.getExpoPushToken(),
                    "Wallet Reloaded \uD83D\uDCB8",
                    "Successfully added \u20B9" + request.getAmount() + " to your wallet",
                    null);
        }
    }

    public List<Transaction> getTransactionHistory() {
        User user = getCurrentUser();
        return transactionRepository.findBySenderIdOrReceiverIdOrderByTimestampDesc(user.getId(), user.getId());
    }

    private void notifyUser(String userEmail, String message) {
        messagingTemplate.convertAndSendToUser(
                userEmail,
                "/queue/notifications",
                message);
    }

    private UserDto mapToDto(User user) {
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setUniqueUserId(user.getUniqueUserId());
        dto.setBalance(user.getBalance());
        return dto;
    }
}
