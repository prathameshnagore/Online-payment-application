package com.wallet.payment.dto;

public class GlobalResponse<T> {
    private boolean success;
    private String message;
    private T data;

    public GlobalResponse() {
    }

    public GlobalResponse(boolean success, String message, T data) {
        this.success = success;
        this.message = message;
        this.data = data;
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public T getData() {
        return data;
    }

    public void setData(T data) {
        this.data = data;
    }

    public static <T> GlobalResponseBuilder<T> builder() {
        return new GlobalResponseBuilder<>();
    }

    public static class GlobalResponseBuilder<T> {
        private boolean success;
        private String message;
        private T data;

        GlobalResponseBuilder() {
        }

        public GlobalResponseBuilder<T> success(boolean success) {
            this.success = success;
            return this;
        }

        public GlobalResponseBuilder<T> message(String message) {
            this.message = message;
            return this;
        }

        public GlobalResponseBuilder<T> data(T data) {
            this.data = data;
            return this;
        }

        public GlobalResponse<T> build() {
            return new GlobalResponse<>(success, message, data);
        }
    }
}
