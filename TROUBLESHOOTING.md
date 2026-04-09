# Troubleshooting Guide

## Backend Issues

### 1. Application Won't Start

#### Error: "JAVA_HOME not found"
**Solution:**
1. Install Java 17 or higher from https://adoptium.net/
2. Set JAVA_HOME environment variable:
   - Windows: System Properties → Environment Variables → New
   - Variable name: `JAVA_HOME`
   - Variable value: `C:\Program Files\Eclipse Adoptium\jdk-17.x.x`
3. Add to PATH: `%JAVA_HOME%\bin`
4. Verify: `java -version`

#### Error: "Could not connect to database"
**Solution:**
1. Check if PostgreSQL is running:
   - Windows: Services → PostgreSQL
   - Or run: `pg_isready`
2. Verify database exists:
   ```sql
   psql -U postgres
   \l
   ```
3. Create database if missing:
   ```sql
   CREATE DATABASE walletdb;
   ```
4. Check credentials in `application.properties`

#### Error: "Port 8080 already in use"
**Solution:**
1. Find process using port 8080:
   ```bash
   netstat -ano | findstr :8080
   ```
2. Kill the process:
   ```bash
   taskkill /PID <process_id> /F
   ```
3. Or change port in `application.properties`:
   ```properties
   server.port=8081
   ```

### 2. Build Errors

#### Error: "mvn not recognized"
**Solution:**
Use Maven wrapper instead:
```bash
mvnw.cmd clean install
```

#### Error: "Compilation failure"
**Solution:**
1. Clean and rebuild:
   ```bash
   mvnw.cmd clean install -U
   ```
2. Delete target folder and rebuild
3. Check Java version: `java -version` (must be 17+)

### 3. Runtime Errors

#### Error: "JWT secret key too short"
**Solution:**
Ensure JWT secret in `application.properties` is at least 256 bits (32 characters)

#### Error: "User not found" during authentication
**Solution:**
1. Check if user exists in database
2. Verify email is correct
3. Check UserRepository is properly configured

## Frontend Issues

### 1. Installation Problems

#### Error: "npm install fails"
**Solution:**
1. Clear npm cache:
   ```bash
   npm cache clean --force
   ```
2. Delete package-lock.json and node_modules
3. Reinstall:
   ```bash
   npm install
   ```

#### Error: "Expo CLI not found"
**Solution:**
Install Expo CLI globally:
```bash
npm install -g expo-cli
```

### 2. Connection Issues

#### Error: "Network Error" or "Cannot connect to backend"
**Solution:**

**For Android Emulator:**
- Use: `http://10.0.2.2:8080/api`
- This is already configured in `services/api.ts`

**For iOS Simulator:**
- Use: `http://localhost:8080/api`
- Update in `services/api.ts`

**For Physical Device:**
1. Find your computer's IP:
   ```bash
   ipconfig  # Windows
   ifconfig  # Mac/Linux
   ```
2. Update `services/api.ts`:
   ```typescript
   const API_URL = 'http://YOUR_IP:8080/api';
   ```
3. Ensure both devices on same WiFi
4. Disable firewall temporarily to test

#### Error: "CORS error"
**Solution:**
Backend CORS is already configured. If still getting errors:
1. Verify backend is running
2. Check SecurityConfig.java CORS settings
3. Clear browser cache (if using web)

### 3. Runtime Errors

#### Error: "Camera permission denied"
**Solution:**
1. Go to device Settings → Apps → Expo Go → Permissions
2. Enable Camera permission
3. Restart the app

#### Error: "AsyncStorage error"
**Solution:**
1. Clear app data
2. Reinstall Expo Go app
3. Or clear storage:
   ```bash
   npm start -- --clear
   ```

#### Error: "Redux store not found"
**Solution:**
Verify store is properly configured in `_layout.tsx`

## Database Issues

### 1. Connection Problems

#### Error: "password authentication failed"
**Solution:**
1. Reset PostgreSQL password:
   ```sql
   ALTER USER postgres PASSWORD 'newpassword';
   ```
2. Update `application.properties`

#### Error: "database does not exist"
**Solution:**
```sql
CREATE DATABASE walletdb;
```

### 2. Data Issues

#### Error: "Duplicate key violation"
**Solution:**
Email or uniqueUserId already exists. Use different values.

#### Error: "Foreign key constraint violation"
**Solution:**
Ensure referenced user exists before creating transaction/request.

## Common Development Issues

### 1. Hot Reload Not Working

**Frontend:**
```bash
npm start -- --clear
```

**Backend:**
Use Spring Boot DevTools (already included in pom.xml)

### 2. Changes Not Reflecting

**Frontend:**
1. Stop the server (Ctrl+C)
2. Clear cache: `npm start -- --clear`
3. Restart

**Backend:**
1. Stop the server
2. Clean: `mvnw.cmd clean`
3. Rebuild and run: `mvnw.cmd spring-boot:run`

### 3. Performance Issues

**Backend:**
1. Check database indexes
2. Enable connection pooling
3. Increase JVM memory:
   ```bash
   set MAVEN_OPTS=-Xmx1024m
   mvnw.cmd spring-boot:run
   ```

**Frontend:**
1. Enable Hermes engine (already enabled)
2. Reduce image sizes
3. Optimize re-renders

## Testing Issues

### Cannot Register User

**Check:**
1. Backend is running
2. Database is accessible
3. Email format is valid
4. All required fields are filled
5. Email doesn't already exist

### Cannot Login

**Check:**
1. User is registered
2. Email and password are correct
3. JWT configuration is correct
4. Token is being stored in AsyncStorage

### Cannot Transfer Money

**Check:**
1. User is authenticated
2. Sufficient balance
3. Receiver's uniqueUserId is correct
4. Amount is greater than zero
5. Not transferring to self

## Platform-Specific Issues

### Windows

#### PowerShell Execution Policy
If scripts won't run:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

#### Path Issues
Use forward slashes or escape backslashes in paths

### Android

#### Emulator Not Starting
1. Enable virtualization in BIOS
2. Install Intel HAXM
3. Use Android Studio AVD Manager

#### App Crashes on Startup
1. Check logcat for errors
2. Verify permissions in AndroidManifest.xml
3. Clear app data

### iOS

#### Simulator Not Found
1. Install Xcode from App Store
2. Install Command Line Tools:
   ```bash
   xcode-select --install
   ```

#### Build Fails
1. Run: `pod install` in ios folder
2. Clean build folder in Xcode

## Getting Help

### Check Logs

**Backend:**
- Console output
- Application logs in `logs/` folder

**Frontend:**
- Metro bundler console
- Browser console (for web)
- React Native Debugger

### Debug Mode

**Backend:**
Add to `application.properties`:
```properties
logging.level.com.wallet.payment=DEBUG
logging.level.org.springframework.web=DEBUG
```

**Frontend:**
Enable remote debugging in Expo Dev Tools

### Still Having Issues?

1. Check README.md for detailed documentation
2. Verify all prerequisites are installed
3. Ensure all configuration files are correct
4. Try running the sample SQL script
5. Check GitHub issues for similar problems
6. Create a new issue with:
   - Error message
   - Steps to reproduce
   - Environment details (OS, Java version, Node version)
   - Relevant logs
