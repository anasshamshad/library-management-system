-- ============================================
-- Library Management System - Database Setup
-- Run this whole file in phpMyAdmin (Import tab)
-- or in the MySQL console.
-- ============================================

CREATE DATABASE IF NOT EXISTS library_management;
USE library_management;

-- Users table (for login)
CREATE TABLE IF NOT EXISTS Users (
    UserID INT AUTO_INCREMENT PRIMARY KEY,
    Username VARCHAR(50) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL
);

-- Books table
CREATE TABLE IF NOT EXISTS Books (
    BookID INT AUTO_INCREMENT PRIMARY KEY,
    Title VARCHAR(150) NOT NULL,
    Author VARCHAR(100) NOT NULL,
    Category VARCHAR(60) NOT NULL,
    Quantity INT NOT NULL DEFAULT 0
);

-- Borrow Records table
CREATE TABLE IF NOT EXISTS BorrowRecords (
    BorrowID INT AUTO_INCREMENT PRIMARY KEY,
    StudentName VARCHAR(100) NOT NULL,
    BookID INT NOT NULL,
    IssueDate DATE NOT NULL,
    ReturnDate DATE DEFAULT NULL,
    Status VARCHAR(20) NOT NULL DEFAULT 'Issued',
    FOREIGN KEY (BookID) REFERENCES Books(BookID)
);

-- Contact Messages table
CREATE TABLE IF NOT EXISTS ContactMessages (
    MessageID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) NOT NULL,
    Message TEXT NOT NULL,
    SentAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample login user (username: admin, password: admin123)
-- Demo login: admin / admin123 (stored as a hash; change it for real use)
INSERT INTO Users (Username, Password) VALUES ('admin', '$2y$10$heYtaGpvpr2UbPmlE4DRWunAknD7F7LHuPsNO3yoi3JcD/bGmKNNS')
ON DUPLICATE KEY UPDATE Password = VALUES(Password);

-- Sample books so the site isn't empty when you demo it
INSERT INTO Books (Title, Author, Category, Quantity) VALUES
('The Alchemist', 'Paulo Coelho', 'Fiction', 4),
('Clean Code', 'Robert C. Martin', 'Programming', 2),
('A Brief History of Time', 'Stephen Hawking', 'Science', 3),
('Atomic Habits', 'James Clear', 'Self-Help', 5);
