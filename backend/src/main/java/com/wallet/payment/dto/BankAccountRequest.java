package com.wallet.payment.dto;

public class BankAccountRequest {
    private String accountNumber;
    private String ifscCode;
    private String bankName;

    public BankAccountRequest() {
    }

    public BankAccountRequest(String accountNumber, String ifscCode, String bankName) {
        this.accountNumber = accountNumber;
        this.ifscCode = ifscCode;
        this.bankName = bankName;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public void setAccountNumber(String accountNumber) {
        this.accountNumber = accountNumber;
    }

    public String getIfscCode() {
        return ifscCode;
    }

    public void setIfscCode(String ifscCode) {
        this.ifscCode = ifscCode;
    }

    public String getBankName() {
        return bankName;
    }

    public void setBankName(String bankName) {
        this.bankName = bankName;
    }
}
