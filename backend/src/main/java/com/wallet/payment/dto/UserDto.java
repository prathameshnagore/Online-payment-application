package com.wallet.payment.dto;

import java.math.BigDecimal;
import com.wallet.payment.entity.KycStatus;

public class UserDto {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String uniqueUserId;
    private BigDecimal balance;
    private KycStatus kycStatus;
    private boolean isBlocked;

    public UserDto() {
    }

    public UserDto(Long id, String name, String email, String phone, String uniqueUserId, BigDecimal balance,
            KycStatus kycStatus, boolean isBlocked) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.uniqueUserId = uniqueUserId;
        this.balance = balance;
        this.kycStatus = kycStatus;
        this.isBlocked = isBlocked;
    }

    public static UserDtoBuilder builder() {
        return new UserDtoBuilder();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getUniqueUserId() {
        return uniqueUserId;
    }

    public void setUniqueUserId(String uniqueUserId) {
        this.uniqueUserId = uniqueUserId;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    public void setBalance(BigDecimal balance) {
        this.balance = balance;
    }

    public KycStatus getKycStatus() {
        return kycStatus;
    }

    public void setKycStatus(KycStatus kycStatus) {
        this.kycStatus = kycStatus;
    }

    public boolean isBlocked() {
        return isBlocked;
    }

    public void setBlocked(boolean blocked) {
        isBlocked = blocked;
    }

    public static class UserDtoBuilder {
        private Long id;
        private String name;
        private String email;
        private String phone;
        private String uniqueUserId;
        private BigDecimal balance;
        private KycStatus kycStatus;
        private boolean isBlocked;

        public UserDtoBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public UserDtoBuilder name(String name) {
            this.name = name;
            return this;
        }

        public UserDtoBuilder email(String email) {
            this.email = email;
            return this;
        }

        public UserDtoBuilder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public UserDtoBuilder uniqueUserId(String uniqueUserId) {
            this.uniqueUserId = uniqueUserId;
            return this;
        }

        public UserDtoBuilder balance(BigDecimal balance) {
            this.balance = balance;
            return this;
        }

        public UserDtoBuilder kycStatus(KycStatus kycStatus) {
            this.kycStatus = kycStatus;
            return this;
        }

        public UserDtoBuilder isBlocked(boolean isBlocked) {
            this.isBlocked = isBlocked;
            return this;
        }

        public UserDto build() {
            return new UserDto(id, name, email, phone, uniqueUserId, balance, kycStatus, isBlocked);
        }
    }
}
