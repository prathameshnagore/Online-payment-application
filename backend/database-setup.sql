-- Database Setup Script for Wallet Payment Application
-- Run this script in PostgreSQL to set up the database

-- Create database (run this as postgres superuser)
-- If database already exists, you can skip this step
CREATE DATABASE walletdb;

-- Connect to the database
\c walletdb;

-- The tables will be automatically created by Spring Boot JPA
-- when you run the application for the first time

-- However, if you want to create them manually, here's the schema:

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    unique_user_id VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(255),
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50),
    wallet_balance DECIMAL(19,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id BIGSERIAL PRIMARY KEY,
    amount DECIMAL(19,2) NOT NULL,
    type VARCHAR(50) NOT NULL,
    sender_id BIGINT REFERENCES users(id),
    receiver_id BIGINT REFERENCES users(id),
    description VARCHAR(500),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) NOT NULL
);

-- Requests table
CREATE TABLE IF NOT EXISTS requests (
    id BIGSERIAL PRIMARY KEY,
    request_from BIGINT NOT NULL REFERENCES users(id),
    request_to BIGINT NOT NULL REFERENCES users(id),
    amount DECIMAL(19,2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_unique_user_id ON users(unique_user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_sender ON transactions(sender_id);
CREATE INDEX IF NOT EXISTS idx_transactions_receiver ON transactions(receiver_id);
CREATE INDEX IF NOT EXISTS idx_transactions_timestamp ON transactions(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_requests_from ON requests(request_from);
CREATE INDEX IF NOT EXISTS idx_requests_to ON requests(request_to);
CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status);

-- Grant privileges (adjust username as needed)
-- GRANT ALL PRIVILEGES ON DATABASE walletdb TO postgres;
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres;

-- Verify tables were created
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Sample query to check if everything is working
-- SELECT * FROM users;
-- SELECT * FROM transactions;
-- SELECT * FROM requests;
