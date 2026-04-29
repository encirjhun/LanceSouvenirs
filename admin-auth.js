const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const router = express.Router();

// Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key_change_this';
const TOKEN_EXPIRY = '8h';

// Database Interface (Assumed generic DB access, replace with your actual DB import)
// const db = require('./db'); 

// --- 1. Admin Login Endpoint ---
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required." });
    }

    try {
        // Example DB query - Replace with your actual DB logic
        // const admin = await db.get('SELECT * FROM admin_users WHERE Username = ?', [username]);
        
        // Mocking DB response for demonstration purposes if DB is not connected
        // In production, fetch 'admin' from the 'admin_users' table created above.
        const admin = null; // REPLACE THIS with actual DB fetch

        if (!admin) {
            return res.status(401).json({ message: "Invalid credentials." });
        }

        const match = await bcrypt.compare(password, admin.PasswordHash);
        if (!match) {
            return res.status(401).json({ message: "Invalid credentials." });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: admin.AdminId, username: admin.Username, role: admin.Role },
            JWT_SECRET,
            { expiresIn: TOKEN_EXPIRY }
        );

        res.json({ token, message: "Login successful" });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ message: "Server error during login." });
    }
});

// --- 2. JWT Authentication Middleware ---
const authenticateAdmin = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

    if (!token) return res.status(401).json({ message: "Access denied. No token provided." });

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ message: "Invalid or expired token." });
        req.admin = decoded;
        next();
    });
};

module.exports = { router, authenticateAdmin };