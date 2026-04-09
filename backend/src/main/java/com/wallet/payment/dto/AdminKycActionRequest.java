package com.wallet.payment.dto;

public class AdminKycActionRequest {
    private String rejectionReason;

    public AdminKycActionRequest() {
    }

    public AdminKycActionRequest(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }
}
