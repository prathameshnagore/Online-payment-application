package com.wallet.payment.dto;

import com.wallet.payment.entity.KycStatus;

public class KycResponse {
    private KycStatus status;
    private String message;

    public KycResponse(KycStatus status, String message) {
        this.status = status;
        this.message = message;
    }

    public KycStatus getStatus() {
        return status;
    }

    public void setStatus(KycStatus status) {
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
