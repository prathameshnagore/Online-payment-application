# Secure Mobile Wallet Payment Application

A full-stack mobile wallet payment application with Spring Boot backend and React Native (Expo) frontend.

## Prerequisites

### Backend
- Java 17 or higher
- PostgreSQL 12 or higher
- Maven (or use included Maven wrapper)

### Frontend
- Node.js 18 or higher
- npm or yarn
- Expo CLI

## Setup Instructions

### 1. Database Setup

1. Install PostgreSQL if not already installed
2. Create a new database:
```sql
CREATE DATABASE walletdb;
```

3. Update database credentials in `backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/walletdb
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
```

### 2. Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Build the project using Maven wrapper (Windows):
```bash
mvnw.cmd clean install
```

Or if you have Maven installed:
```bash
mvn clean install
```

3. Run the application:
```bash
mvnw.cmd spring-boot:run
```

Or:
```bash
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

### 3. Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend/payment-application
```

2. Install dependencies:
```bash
npm install
```

3. Update API base URL in `services/api.ts` if needed (default is `http://localhost:8080`)

4. Start the development server:
```bash
npm start
```

5. Run on specific platform:
- Android: `npm run android`
- iOS: `npm run ios`
- Web: `npm run web`

## Configuration

### Backend Configuration

Edit `backend/src/main/resources/application.properties`:

```properties
# Database Configuration
spring.datasource.url=jdbc:postgresql://localhost:5432/walletdb
spring.datasource.username=postgres
spring.datasource.password=YOUR_PASSWORD
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# JWT Configuration
jwt.secret=YOUR_SECRET_KEY
jwt.expiration=86400000

# Razorpay Configuration (for payment gateway)
razorpay.key.id=YOUR_RAZORPAY_KEY_ID
razorpay.key.secret=YOUR_RAZORPAY_SECRET
```

### Frontend Configuration

Update API endpoint in `frontend/payment-application/services/api.ts`:
```typescript
const API_BASE_URL = 'http://YOUR_BACKEND_IP:8080';
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Wallet Operations
- `GET /api/wallet/profile` - Get user profile
- `POST /api/wallet/transfer` - Transfer money to another user
- `POST /api/wallet/create-order` - Create Razorpay order for adding money
- `POST /api/wallet/verify-payment` - Verify and add money to wallet
- `GET /api/wallet/transactions` - Get transaction history

## Features

### Backend
- User authentication with JWT
- Secure password encryption
- Money transfer between users
- Transaction history
- Razorpay payment integration
- WebSocket support for real-time notifications
- Global exception handling
- CORS configuration for cross-origin requests

### Frontend
- User registration and login
- QR code generation and scanning
- Send and receive money
- Add money to wallet
- Transaction history
- Real-time balance updates
- Secure token-based authentication

## Security Features

- JWT-based authentication
- Password encryption using BCrypt
- CSRF protection
- CORS configuration
- Secure WebSocket connections
- Input validation

## Troubleshooting

### Backend Issues

1. **Database Connection Error**
   - Ensure PostgreSQL is running
   - Verify database credentials in application.properties
   - Check if database 'walletdb' exists

2. **Port Already in Use**
   - Change server port in application.properties:
   ```properties
   server.port=8081
   ```

3. **Maven Build Fails**
   - Ensure Java 17 is installed: `java -version`
   - Clear Maven cache: `mvnw.cmd clean`

### Frontend Issues

1. **Cannot Connect to Backend**
   - Verify backend is running
   - Check API_BASE_URL in services/api.ts
   - For Android emulator, use `http://10.0.2.2:8080`
   - For iOS simulator, use `http://localhost:8080`
   - For physical device, use your computer's IP address

2. **Expo Start Issues**
   - Clear cache: `npm start -- --clear`
   - Delete node_modules and reinstall: `rm -rf node_modules && npm install`

3. **Camera Permission Issues**
   - Ensure camera permissions are granted in device settings
   - For Android, check AndroidManifest.xml permissions

## Project Structure

```
secure mobile Wallet Payment Application/
├── backend/
│   ├── src/main/java/com/wallet/payment/
│   │   ├── config/          # Configuration classes
│   │   ├── controller/      # REST controllers
│   │   ├── dto/            # Data Transfer Objects
│   │   ├── entity/         # JPA entities
│   │   ├── exception/      # Exception handlers
│   │   ├── repository/     # Data repositories
│   │   ├── security/       # Security configurations
│   │   └── service/        # Business logic
│   └── src/main/resources/
│       └── application.properties
├── frontend/payment-application/
│   ├── app/                # Expo Router screens
│   ├── components/         # Reusable components
│   ├── services/          # API services
│   └── store/             # Redux store
└── README.md
```

## Technologies Used

### Backend
- Spring Boot 3.2.3
- Spring Security
- Spring Data JPA
- PostgreSQL
- JWT (JSON Web Tokens)
- Lombok
- Razorpay SDK
- WebSocket

### Frontend
- React Native
- Expo
- TypeScript
- Redux Toolkit
- Axios
- React Navigation
- Expo Camera (QR Scanner)
- React Native QR Code SVG

## License

This project is for educational purposes.

## Support

For issues and questions, please create an issue in the repository.
