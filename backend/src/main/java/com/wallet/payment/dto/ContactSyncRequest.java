package com.wallet.payment.dto;

import java.util.List;

public class ContactSyncRequest {
    private List<String> phoneNumbers;

    public ContactSyncRequest() {
    }

    public ContactSyncRequest(List<String> phoneNumbers) {
        this.phoneNumbers = phoneNumbers;
    }

    public List<String> getPhoneNumbers() {
        return phoneNumbers;
    }

    public void setPhoneNumbers(List<String> phoneNumbers) {
        this.phoneNumbers = phoneNumbers;
    }
}
