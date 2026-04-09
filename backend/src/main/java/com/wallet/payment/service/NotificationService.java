package com.wallet.payment.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
public class NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);
    private static final String EXPO_PUSH_API_URL = "https://exp.host/--/api/v2/push/send";
    private final RestTemplate restTemplate;

    public NotificationService() {
        this.restTemplate = new RestTemplate();
    }

    public void sendPushNotification(String expoPushToken, String title, String body, Map<String, Object> data) {
        if (expoPushToken == null || expoPushToken.trim().isEmpty()) {
            logger.warn("Attempted to send notification but push token is exactly empty");
            return;
        }

        if (!expoPushToken.startsWith("ExponentPushToken[") && !expoPushToken.startsWith("ExpoPushToken[")) {
            logger.warn("Invalid Expo Push Token format: {}", expoPushToken);
            return;
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Accept", "application/json");

            Map<String, Object> message = new HashMap<>();
            message.put("to", expoPushToken);
            message.put("sound", "default");
            message.put("title", title);
            message.put("body", body);

            if (data != null && !data.isEmpty()) {
                message.put("data", data);
            }

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(message, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(EXPO_PUSH_API_URL, request, String.class);

            if (response.getStatusCode().is2xxSuccessful()) {
                logger.info("Successfully sent push notification to: {}", expoPushToken);
            } else {
                logger.error("Failed to send push notification. Status: {}", response.getStatusCode());
            }
        } catch (Exception e) {
            logger.error("Error sending push notification to {}: {}", expoPushToken, e.getMessage());
        }
    }
}
