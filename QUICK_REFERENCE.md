# Quick Reference Card

## Essential Commands

### Database Setup
```sql
-- Create database
CREATE DATABASE walletdb;

-- Connect to database
\c walletdb

-- Check tables
\dt
```

### Backend Commands

```bash
# Build project
cd backend
mvnw.cmd clean install

# Run application
mvnw.cmd spring-boot:run

# Build without tests
mvnw.cmd clean install -DskipTests

# Clean build
mvnw.cmd clean
```

### Frontend Commands

```bash
# Install dependencies
cd frontend/payment-application
npm install

# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on Web
npm run web

# Clear cache
npm start -- --clear

# Reinstall dependencies
rm -rf node_modules
npm install
```

## Quick Start (3 Steps)

1. **Database:** `CREATE DATABASE walletdb;`
2. **Backend:** Double-click `start-backend.bat`
3. **Frontend:** Double-click `start-frontend.bat`

## Configuration Files

| File | Purpose |
|------|---------|
| `backend/src/main/resources/application.properties` | Database & JWT config |
| `frontend/payment-application/services/api.ts` | API endpoint URL |

## Default Ports

- Backend: `http://localhost:8080`
- Frontend Metro: `http://localhost:8081`

## API Endpoints Quick Reference

```
POST   /api/auth/register          - Register user
POST   /api/auth/login             - Login user
GET    /api/wallet/profile         - Get profile
POST   /api/wallet/transfer        - Transfer money
POST   /api/wallet/create-order    - Create payment order
POST   /api/wallet/verify-payment  - Verify payment
GET    /api/wallet/transactions    - Get transactions
```

## Common Issues & Quick Fixes

| Issue | Quick Fix |
|-------|-----------|
| Backend won't start | Check PostgreSQL is running |
| Port 8080 in use | Change port in application.properties |
| Frontend can't connect | Update API URL in services/api.ts |
| Build fails | Run `mvnw.cmd clean install` |
| npm install fails | Delete node_modules, run `npm install` |

## Device-Specific API URLs

```typescript
// Android Emulator
const API_URL = 'http://10.0.2.2:8080/api';

// iOS Simulator
const API_URL = 'http://localhost:8080/api';

// Physical Device (replace with your IP)
const API_URL = 'http://192.168.1.100:8080/api';
```

## Find Your IP Address

```bash
# Windows
ipconfig

# Mac/Linux
ifconfig
# or
ip addr
```

## Test API with cURL

```bash
# Register
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","phone":"1234567890","password":"pass123"}'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"pass123"}'

# Get Profile (replace TOKEN)
curl -X GET http://localhost:8080/api/wallet/profile \
  -H "Authorization: Bearer TOKEN"
```

## Environment Variables

```properties
# Database
spring.datasource.url=jdbc:postgresql://localhost:5432/walletdb
spring.datasource.username=postgres
spring.datasource.password=YOUR_PASSWORD

# JWT
jwt.secret=YOUR_SECRET_KEY
jwt.expiration=86400000

# Server
server.port=8080
```

## Useful Batch Scripts

- `start-backend.bat` - Start backend server
- `start-frontend.bat` - Start frontend dev server
- `build-backend.bat` - Build backend project

## Check Prerequisites

```bash
# Java version (need 17+)
java -version

# Node version (need 18+)
node -version

# PostgreSQL version
psql --version

# Maven (optional, wrapper included)
mvn -version
```

## Project Structure

```
├── backend/
│   ├── src/main/java/com/wallet/payment/
│   │   ├── config/          # Configurations
│   │   ├── controller/      # REST APIs
│   │   ├── service/         # Business logic
│   │   ├── repository/      # Database
│   │   └── entity/          # Models
│   └── src/main/resources/
│       └── application.properties
├── frontend/payment-application/
│   ├── app/                 # Screens
│   ├── services/            # API calls
│   └── store/               # State management
└── Documentation files
```

## Important Files to Check

1. `application.properties` - Database credentials
2. `services/api.ts` - API endpoint URL
3. `pom.xml` - Backend dependencies
4. `package.json` - Frontend dependencies

## Logs Location

- Backend: Console output
- Frontend: Metro bundler console
- Database: PostgreSQL logs

## Default Test User

Create your own:
```json
{
  "name": "Test User",
  "email": "test@example.com",
  "phone": "1234567890",
  "password": "password123"
}
```

## Security Notes

- JWT tokens expire in 24 hours
- Passwords are BCrypt hashed
- Change JWT secret for production
- Use HTTPS in production

## Getting Help

1. Check `SETUP_GUIDE.md` for setup
2. Check `TROUBLESHOOTING.md` for issues
3. Check `API_DOCUMENTATION.md` for API details
4. Check `README.md` for full documentation

## Version Info

- Spring Boot: 3.2.3
- Java: 17+
- Node.js: 18+
- React Native: 0.81.5
- Expo: ~54.0.33
- PostgreSQL: 12+

---

**Pro Tip:** Keep this file handy for quick reference during development!
