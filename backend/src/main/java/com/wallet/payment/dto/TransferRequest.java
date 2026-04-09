package com.wallet.payment.dto;

import java.math.BigDecimal;

public class TransferRequest {
    private String receiverUserId;
    private BigDecimal amount;
    private String description;

    public TransferRequest() {
    }

    public TransferRequest(String receiverUserId, BigDecimal amount, String description) {
        this.receiverUserId = receiverUserId;
        this.amount = amount;
        this.description = description;
    }

    public String getReceiverUserId() {
        return receiverUserId;
    }

    public void setReceiverUserId(String receiverUserId) {
        this.receiverUserId = receiverUserId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
