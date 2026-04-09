# Quick Setup Guide

## Step 1: Install Prerequisites

### Required Software:
1. **Java 17 or higher** - Download from https://adoptium.net/
2. **PostgreSQL 12+** - Download from https://www.postgresql.org/download/
3. **Node.js 18+** - Download from https://nodejs.org/

### Verify Installation:
```bash
java -version
psql --version
node --version
npm --version
```

## Step 2: Database Setup

1. Open PostgreSQL command line (psql) or pgAdmin
2. Create database:
```sql
CREATE DATABASE walletdb;
```

3. Update password in `backend/src/main/resources/application.properties`:
```properties
spring.datasource.password=YOUR_POSTGRES_PASSWORD
```

## Step 3: Start Backend

### Option 1: Using Batch File (Easiest)
Double-click `start-backend.bat`

### Option 2: Using Command Line
```bash
cd backend
mvnw.cmd spring-boot:run
```

Wait for message: "Started PaymentApplication in X seconds"

## Step 4: Start Frontend

### Option 1: Using Batch File (Easiest)
Double-click `start-frontend.bat`

### Option 2: Using Command Line
```bash
cd frontend/payment-application
npm install
npm start
```

## Step 5: Run on Device/Emulator

After frontend starts, you'll see a QR code. Choose:
- Press `a` for Android emulator
- Press `i` for iOS simulator
- Press `w` for web browser
- Scan QR code with Expo Go app on physical device

## Important Notes

### For Android Emulator:
- API URL is already set to `http://10.0.2.2:8080` (works with Android emulator)

### For iOS Simulator:
- Change API URL in `frontend/payment-application/services/api.ts` to:
```typescript
const API_URL = 'http://localhost:8080/api';
```

### For Physical Device:
1. Find your computer's IP address:
   - Windows: `ipconfig` (look for IPv4 Address)
   - Mac/Linux: `ifconfig` or `ip addr`
2. Update API URL in `frontend/payment-application/services/api.ts`:
```typescript
const API_URL = 'http://YOUR_IP_ADDRESS:8080/api';
```
3. Ensure your phone and computer are on the same WiFi network

## Testing the Application

### 1. Register a New User
- Open the app
- Click "Register"
- Fill in details:
  - Name: Test User
  - Email: test@example.com
  - Phone: 1234567890
  - Password: password123

### 2. Login
- Use the credentials you just created
- You'll see your wallet dashboard with balance ₹0

### 3. Test Features
- View your unique User ID (for receiving money)
- Check transaction history
- Scan QR codes (requires camera permission)

## Common Issues & Solutions

### Backend won't start:
1. Check if PostgreSQL is running
2. Verify database credentials
3. Ensure port 8080 is not in use
4. Check Java version: `java -version` (should be 17+)

### Frontend won't start:
1. Delete node_modules: `rm -rf node_modules`
2. Reinstall: `npm install`
3. Clear cache: `npm start -- --clear`

### Cannot connect to backend:
1. Verify backend is running (check console for "Started PaymentApplication")
2. Check API URL in `services/api.ts`
3. Disable firewall temporarily to test
4. For physical device, ensure same WiFi network

### Database connection error:
1. Verify PostgreSQL is running
2. Check database name is "walletdb"
3. Verify username and password in application.properties
4. Test connection: `psql -U postgres -d walletdb`

## Default Credentials

### Database:
- Database: walletdb
- Username: postgres
- Password: (set in application.properties)

### Application:
- No default users - you must register

## Next Steps

1. Create multiple user accounts to test money transfer
2. Generate QR codes for each user
3. Test sending money between users
4. View transaction history
5. (Optional) Configure Razorpay for real payment integration

## Support

If you encounter issues:
1. Check the main README.md for detailed documentation
2. Review error messages in console
3. Verify all prerequisites are installed correctly
4. Ensure all configuration files are properly set up

## Security Note

This is a development setup. For production:
1. Change JWT secret key
2. Use environment variables for sensitive data
3. Enable HTTPS
4. Configure proper CORS origins
5. Set up proper database security
6. Use production Razorpay keys
