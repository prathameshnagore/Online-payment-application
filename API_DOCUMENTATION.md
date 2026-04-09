# API Documentation

Base URL: `http://localhost:8080/api`

## Authentication Endpoints

### 1. Register User

**Endpoint:** `POST /auth/register`

**Description:** Register a new user account

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "1234567890",
      "uniqueUserId": "A1B2C3D4",
      "balance": 0.00
    }
  }
}
```

**Error Response:** `400 Bad Request`
```json
{
  "success": false,
  "message": "Email is already registered",
  "data": null
}
```

---

### 2. Login

**Endpoint:** `POST /auth/login`

**Description:** Authenticate user and get JWT token

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "1234567890",
      "uniqueUserId": "A1B2C3D4",
      "balance": 1000.00
    }
  }
}
```

**Error Response:** `400 Bad Request`
```json
{
  "success": false,
  "message": "Invalid credentials",
  "data": null
}
```

---

## Wallet Endpoints

**Note:** All wallet endpoints require authentication. Include JWT token in header:
```
Authorization: Bearer <token>
```

### 3. Get User Profile

**Endpoint:** `GET /wallet/profile`

**Description:** Get current user's profile and balance

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Profile fetched",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "uniqueUserId": "A1B2C3D4",
    "balance": 1000.00
  }
}
```

---

### 4. Transfer Money

**Endpoint:** `POST /wallet/transfer`

**Description:** Transfer money to another user

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "receiverUserId": "B2C3D4E5",
  "amount": 100.00,
  "description": "Payment for lunch"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Transfer successful",
  "data": null
}
```

**Error Responses:**

Insufficient Balance - `400 Bad Request`
```json
{
  "success": false,
  "message": "Insufficient balance",
  "data": null
}
```

Receiver Not Found - `400 Bad Request`
```json
{
  "success": false,
  "message": "Receiver not found",
  "data": null
}
```

Invalid Amount - `400 Bad Request`
```json
{
  "success": false,
  "message": "Amount must be greater than zero",
  "data": null
}
```

---

### 5. Create Razorpay Order

**Endpoint:** `POST /wallet/create-order`

**Description:** Create a Razorpay order for adding money to wallet

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `amount` (required): Amount to add (e.g., 500.00)

**Example:** `POST /wallet/create-order?amount=500.00`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Order created",
  "data": {
    "orderId": "order_MNOPqrstuvwxyz",
    "amount": 500.00
  }
}
```

---

### 6. Verify Payment and Add Money

**Endpoint:** `POST /wallet/verify-payment`

**Description:** Verify Razorpay payment and add money to wallet

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "amount": 500.00,
  "razorpayPaymentId": "pay_ABCDefghijklmn",
  "razorpayOrderId": "order_MNOPqrstuvwxyz",
  "razorpaySignature": "signature_string"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Money added to wallet successfully",
  "data": null
}
```

---

### 7. Get Transaction History

**Endpoint:** `GET /wallet/transactions`

**Description:** Get all transactions for current user

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Transactions fetched",
  "data": [
    {
      "id": 1,
      "amount": 100.00,
      "type": "SEND",
      "sender": {
        "id": 1,
        "name": "John Doe",
        "uniqueUserId": "A1B2C3D4"
      },
      "receiver": {
        "id": 2,
        "name": "Jane Smith",
        "uniqueUserId": "B2C3D4E5"
      },
      "description": "Payment for lunch",
      "timestamp": "2024-02-27T10:30:00",
      "status": "SUCCESS"
    },
    {
      "id": 2,
      "amount": 500.00,
      "type": "ADD",
      "sender": null,
      "receiver": {
        "id": 1,
        "name": "John Doe",
        "uniqueUserId": "A1B2C3D4"
      },
      "description": "Added via Razorpay",
      "timestamp": "2024-02-27T09:00:00",
      "status": "SUCCESS"
    }
  ]
}
```

---

## Transaction Types

- `SEND` - Money sent to another user
- `RECEIVE` - Money received from another user
- `ADD` - Money added to wallet via payment gateway

## Transaction Status

- `SUCCESS` - Transaction completed successfully
- `FAILED` - Transaction failed

## Error Codes

| Status Code | Description |
|------------|-------------|
| 200 | Success |
| 400 | Bad Request (validation error, business logic error) |
| 401 | Unauthorized (invalid or missing token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 500 | Internal Server Error |

## Common Error Responses

### Unauthorized
```json
{
  "success": false,
  "message": "Unauthorized access",
  "data": null
}
```

### Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "data": {
    "email": "Email is required",
    "password": "Password must be at least 6 characters"
  }
}
```

### Internal Server Error
```json
{
  "success": false,
  "message": "An error occurred: <error details>",
  "data": null
}
```

## WebSocket Endpoints

### Connect to WebSocket

**Endpoint:** `ws://localhost:8080/api/ws`

**Description:** Connect to WebSocket for real-time notifications

**Usage:**
```javascript
const socket = new SockJS('http://localhost:8080/api/ws');
const stompClient = Stomp.over(socket);

stompClient.connect({}, function(frame) {
  stompClient.subscribe('/user/queue/notifications', function(message) {
    console.log('Notification:', message.body);
  });
});
```

**Notification Format:**
```
"You received 100.00 from John Doe"
"Successfully added 500.00 to your wallet"
```

## Rate Limiting

Currently, no rate limiting is implemented. For production, consider implementing rate limiting to prevent abuse.

## Security

### JWT Token
- Tokens expire after 24 hours (86400000 ms)
- Include token in Authorization header: `Bearer <token>`
- Store token securely (AsyncStorage for mobile, HttpOnly cookie for web)

### Password Security
- Passwords are hashed using BCrypt
- Minimum password length: 6 characters (recommended: 8+)
- Never send passwords in plain text

### CORS
- Configured to allow all origins in development
- For production, restrict to specific origins

## Testing with Postman/cURL

### Register User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "1234567890",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Get Profile (with token)
```bash
curl -X GET http://localhost:8080/api/wallet/profile \
  -H "Authorization: Bearer <your_token_here>"
```

### Transfer Money
```bash
curl -X POST http://localhost:8080/api/wallet/transfer \
  -H "Authorization: Bearer <your_token_here>" \
  -H "Content-Type: application/json" \
  -d '{
    "receiverUserId": "B2C3D4E5",
    "amount": 100.00,
    "description": "Test transfer"
  }'
```

## Notes

1. All monetary amounts are in decimal format with 2 decimal places
2. Timestamps are in ISO 8601 format
3. User IDs are auto-generated 8-character alphanumeric strings
4. Email addresses must be unique
5. Phone numbers are stored as strings (no validation currently)
6. Transaction history is sorted by timestamp in descending order
7. WebSocket notifications are sent to the receiver when money is transferred
