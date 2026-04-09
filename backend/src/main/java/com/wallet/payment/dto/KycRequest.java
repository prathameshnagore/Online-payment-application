package com.wallet.payment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class KycRequest {

    @NotBlank(message = "Aadhaar Number is required")
    @Pattern(regexp = "^[2-9]{1}[0-9]{3}[0-9]{4}[0-9]{4}$", message = "Invalid Aadhaar Number format")
    private String aadhaarNumber;

    @NotBlank(message = "PAN Number is required")
    @Pattern(regexp = "^[A-Z]{5}[0-9]{4}[A-Z]{1}$", message = "Invalid PAN Number format")
    private String panNumber;

    @NotBlank(message = "Document URL is required")
    private String documentUrl;

    @NotBlank(message = "Selfie URL is required")
    private String selfieUrl;

    public KycRequest() {
    }

    public KycRequest(String aadhaarNumber, String panNumber, String documentUrl, String selfieUrl) {
        this.aadhaarNumber = aadhaarNumber;
        this.panNumber = panNumber;
        this.documentUrl = documentUrl;
        this.selfieUrl = selfieUrl;
    }

    public String getAadhaarNumber() {
        return aadhaarNumber;
    }

    public void setAadhaarNumber(String aadhaarNumber) {
        this.aadhaarNumber = aadhaarNumber;
    }

    public String getPanNumber() {
        return panNumber;
    }

    public void setPanNumber(String panNumber) {
        this.panNumber = panNumber;
    }

    public String getDocumentUrl() {
        return documentUrl;
    }

    public void setDocumentUrl(String documentUrl) {
        this.documentUrl = documentUrl;
    }

    public String getSelfieUrl() {
        return selfieUrl;
    }

    public void setSelfieUrl(String selfieUrl) {
        this.selfieUrl = selfieUrl;
    }
}
