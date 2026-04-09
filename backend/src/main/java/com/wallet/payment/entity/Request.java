package com.wallet.payment.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "requests")
public class Request {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "request_from", nullable = false)
    private User requestFrom;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "request_to", nullable = false)
    private User requestTo;

    @Column(nullable = false)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RequestStatus status = RequestStatus.PENDING;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Request() {
    }

    public Request(Long id, User requestFrom, User requestTo, BigDecimal amount, RequestStatus status,
            LocalDateTime createdAt) {
        this.id = id;
        this.requestFrom = requestFrom;
        this.requestTo = requestTo;
        this.amount = amount;
        if (status != null) {
            this.status = status;
        }
        if (createdAt != null) {
            this.createdAt = createdAt;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getRequestFrom() {
        return requestFrom;
    }

    public void setRequestFrom(User requestFrom) {
        this.requestFrom = requestFrom;
    }

    public User getRequestTo() {
        return requestTo;
    }

    public void setRequestTo(User requestTo) {
        this.requestTo = requestTo;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public RequestStatus getStatus() {
        return status;
    }

    public void setStatus(RequestStatus status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public static RequestBuilder builder() {
        return new RequestBuilder();
    }

    public static class RequestBuilder {
        private Long id;
        private User requestFrom;
        private User requestTo;
        private BigDecimal amount;
        private RequestStatus status = RequestStatus.PENDING;
        private LocalDateTime createdAt = LocalDateTime.now();

        RequestBuilder() {
        }

        public RequestBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public RequestBuilder requestFrom(User requestFrom) {
            this.requestFrom = requestFrom;
            return this;
        }

        public RequestBuilder requestTo(User requestTo) {
            this.requestTo = requestTo;
            return this;
        }

        public RequestBuilder amount(BigDecimal amount) {
            this.amount = amount;
            return this;
        }

        public RequestBuilder status(RequestStatus status) {
            this.status = status;
            return this;
        }

        public RequestBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public Request build() {
            return new Request(id, requestFrom, requestTo, amount, status, createdAt);
        }
    }
}
