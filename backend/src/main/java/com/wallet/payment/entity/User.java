package com.wallet.payment.entity;

import jakarta.persistence.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import com.wallet.payment.entity.KycStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "users")
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class User implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String uniqueUserId; // Used for QR codes & sending logic

    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(name = "phone")
    private String phone;

    @Column(nullable = false)
    @JsonIgnore
    private String password;

    @Enumerated(EnumType.STRING)
    private Role role;

    @Column(name = "wallet_balance")
    private BigDecimal balance = BigDecimal.ZERO;

    @Column(name = "expo_push_token")
    private String expoPushToken;

    @Column(name = "transaction_pin", length = 6)
    private String transactionPin;

    @Enumerated(EnumType.STRING)
    @Column(name = "kyc_status")
    private KycStatus kycStatus = KycStatus.UNVERIFIED;

    @Column(name = "document_type")
    private String documentType;

    @Column(name = "document_number")
    private String documentNumber;

    @Column(name = "created_at")
    private java.time.LocalDateTime createdAt = java.time.LocalDateTime.now();

    @Column(name = "is_blocked")
    private boolean isBlocked = false;

    public User() {
    }

    public User(Long id, String uniqueUserId, String name, String email, String phone, String password, Role role,
            BigDecimal balance, String expoPushToken, String transactionPin, KycStatus kycStatus, String documentType,
            String documentNumber,
            java.time.LocalDateTime createdAt, boolean isBlocked) {
        this.id = id;
        this.uniqueUserId = uniqueUserId;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.password = password;
        this.role = role;
        this.expoPushToken = expoPushToken;
        this.transactionPin = transactionPin;
        this.documentType = documentType;
        this.documentNumber = documentNumber;
        if (kycStatus != null) {
            this.kycStatus = kycStatus;
        }
        if (balance != null) {
            this.balance = balance;
        }
        if (createdAt != null) {
            this.createdAt = createdAt;
        }
        this.isBlocked = isBlocked;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUniqueUserId() {
        return uniqueUserId;
    }

    public void setUniqueUserId(String uniqueUserId) {
        this.uniqueUserId = uniqueUserId;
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

    @Override
    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    public void setBalance(BigDecimal balance) {
        this.balance = balance;
    }

    public String getExpoPushToken() {
        return expoPushToken;
    }

    public void setExpoPushToken(String expoPushToken) {
        this.expoPushToken = expoPushToken;
    }

    public String getTransactionPin() {
        return transactionPin;
    }

    public void setTransactionPin(String transactionPin) {
        this.transactionPin = transactionPin;
    }

    public KycStatus getKycStatus() {
        return kycStatus;
    }

    public void setKycStatus(KycStatus kycStatus) {
        this.kycStatus = kycStatus;
    }

    public String getDocumentType() {
        return documentType;
    }

    public void setDocumentType(String documentType) {
        this.documentType = documentType;
    }

    public String getDocumentNumber() {
        return documentNumber;
    }

    public void setDocumentNumber(String documentNumber) {
        this.documentNumber = documentNumber;
    }

    public java.time.LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(java.time.LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public boolean isBlocked() {
        return isBlocked;
    }

    public void setBlocked(boolean blocked) {
        isBlocked = blocked;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }

    public static UserBuilder builder() {
        return new UserBuilder();
    }

    public static class UserBuilder {
        private Long id;
        private String uniqueUserId;
        private String name;
        private String email;
        private String phone;
        private String password;
        private Role role;
        private BigDecimal balance = BigDecimal.ZERO;
        private String expoPushToken;
        private String transactionPin;
        private KycStatus kycStatus = KycStatus.UNVERIFIED;
        private String documentType;
        private String documentNumber;
        private java.time.LocalDateTime createdAt = java.time.LocalDateTime.now();
        private boolean isBlocked = false;

        UserBuilder() {
        }

        public UserBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public UserBuilder uniqueUserId(String uniqueUserId) {
            this.uniqueUserId = uniqueUserId;
            return this;
        }

        public UserBuilder name(String name) {
            this.name = name;
            return this;
        }

        public UserBuilder email(String email) {
            this.email = email;
            return this;
        }

        public UserBuilder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public UserBuilder password(String password) {
            this.password = password;
            return this;
        }

        public UserBuilder role(Role role) {
            this.role = role;
            return this;
        }

        public UserBuilder balance(BigDecimal balance) {
            this.balance = balance;
            return this;
        }

        public UserBuilder expoPushToken(String expoPushToken) {
            this.expoPushToken = expoPushToken;
            return this;
        }

        public UserBuilder transactionPin(String transactionPin) {
            this.transactionPin = transactionPin;
            return this;
        }

        public UserBuilder kycStatus(KycStatus kycStatus) {
            this.kycStatus = kycStatus;
            return this;
        }

        public UserBuilder documentType(String documentType) {
            this.documentType = documentType;
            return this;
        }

        public UserBuilder documentNumber(String documentNumber) {
            this.documentNumber = documentNumber;
            return this;
        }

        public UserBuilder createdAt(java.time.LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public UserBuilder isBlocked(boolean isBlocked) {
            this.isBlocked = isBlocked;
            return this;
        }

        public User build() {
            return new User(id, uniqueUserId, name, email, phone, password, role, balance, expoPushToken,
                    transactionPin, kycStatus,
                    documentType, documentNumber, createdAt, isBlocked);
        }
    }
}
