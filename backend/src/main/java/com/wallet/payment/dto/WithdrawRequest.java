package com.wallet.payment.dto;

import java.math.BigDecimal;

public class WithdrawRequest {
    private Long bankAccountId;
    private BigDecimal amount;
    private String transactionPin; // Required for security

    public WithdrawRequest() {
    }

    public WithdrawRequest(Long bankAccountId, BigDecimal amount, String transactionPin) {
        this.bankAccountId = bankAccountId;
        this.amount = amount;
        this.transactionPin = transactionPin;
    }

    public Long getBankAccountId() {
        return bankAccountId;
    }

    public void setBankAccountId(Long bankAccountId) {
        this.bankAccountId = bankAccountId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getTransactionPin() {
        return transactionPin;
    }

    public void setTransactionPin(String transactionPin) {
        this.transactionPin = transactionPin;
    }
}
