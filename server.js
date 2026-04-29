const express = require('express');
const sql = require('mssql');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

const app = express();

// JWT Secret (In production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'lance_souvenirs_secret_key_change_in_production';

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
// Serve static files (HTML, CSS, JS) from the current directory
app.use(express.static(__dirname));

// Nodemailer Transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'encirjhun08@gmail.com', // <--- Replace with your actual Gmail
        pass: process.env.EMAIL_PASS || 'gpmw cgbm xmkh jmph'      // <--- Replace with your actual 16-char App Password
    }
});

const dbConfig = {
    user: 'sa',
    password: 'Optimus_01', // Ensure this is correct
    server: '3.104.96.106',
    port: 1433,
    database: 'MyDevtest',
    options: {
        encrypt: false,  // Disabled for IP address connection
        trustServerCertificate: true,
        enableArithAbort: true,
        // Bypass TLS ServerName validation for IP address connections
        cryptoCredentialsDetails: {
            minVersion: 'TLSv1'
        }
    }
};

// Global pool to avoid reconnecting on every request
let poolPromise = sql.connect(dbConfig)
    .then(async pool => {
        console.log('✅ Connected to SQL Server');

        // Ensure Admin Table Exists
        await pool.request().query(`
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='LHA_AdminUsers' AND xtype='U')
            CREATE TABLE dbo.LHA_AdminUsers (
                AdminId INT IDENTITY(1,1) PRIMARY KEY,
                Username NVARCHAR(100) NOT NULL UNIQUE,
                PasswordHash NVARCHAR(255) NOT NULL,
                Role NVARCHAR(50) NOT NULL
            )
        `);

        // Ensure ProdCategory column exists in LHA_ProdList
        await pool.request().query(`
            IF EXISTS (SELECT * FROM sysobjects WHERE name='LHA_ProdList' AND xtype='U')
            BEGIN
                IF NOT EXISTS (SELECT * FROM syscolumns WHERE id=OBJECT_ID('LHA_ProdList') AND name='ProdCategory')
                ALTER TABLE dbo.LHA_ProdList ADD ProdCategory NVARCHAR(100) NULL;
            END
        `);

        // Ensure Tier column exists in LHA_Users
        await pool.request().query(`
            IF EXISTS (SELECT * FROM sysobjects WHERE name='LHA_Users' AND xtype='U')
            BEGIN
                IF NOT EXISTS (SELECT * FROM syscolumns WHERE id=OBJECT_ID('LHA_Users') AND name='Tier')
                ALTER TABLE dbo.LHA_Users ADD Tier NVARCHAR(50) DEFAULT 'Regular' WITH VALUES;
            END
        `);

        // Ensure FirstName and LastName columns exist in LHA_Users
        await pool.request().query(`
            IF EXISTS (SELECT * FROM sysobjects WHERE name='LHA_Users' AND xtype='U')
            BEGIN
                IF NOT EXISTS (SELECT * FROM syscolumns WHERE id=OBJECT_ID('LHA_Users') AND name='FirstName')
                    ALTER TABLE dbo.LHA_Users ADD FirstName NVARCHAR(100) NULL;
                IF NOT EXISTS (SELECT * FROM syscolumns WHERE id=OBJECT_ID('LHA_Users') AND name='LastName')
                    ALTER TABLE dbo.LHA_Users ADD LastName NVARCHAR(100) NULL;
                IF NOT EXISTS (SELECT * FROM syscolumns WHERE id=OBJECT_ID('LHA_Users') AND name='ExpoPushToken')
                    ALTER TABLE dbo.LHA_Users ADD ExpoPushToken NVARCHAR(255) NULL;
            END
        `);

        // Ensure Shipping and Payment columns exist in LHA_Orders
        await pool.request().query(`
            IF EXISTS (SELECT * FROM sysobjects WHERE name='LHA_Orders' AND xtype='U')
            BEGIN
                IF NOT EXISTS (SELECT * FROM syscolumns WHERE id=OBJECT_ID('LHA_Orders') AND name='ShippingAddress')
                    ALTER TABLE dbo.LHA_Orders ADD ShippingAddress NVARCHAR(500) NULL;
                IF NOT EXISTS (SELECT * FROM syscolumns WHERE id=OBJECT_ID('LHA_Orders') AND name='ContactNumber')
                    ALTER TABLE dbo.LHA_Orders ADD ContactNumber NVARCHAR(50) NULL;
                IF NOT EXISTS (SELECT * FROM syscolumns WHERE id=OBJECT_ID('LHA_Orders') AND name='PaymentMethod')
                    ALTER TABLE dbo.LHA_Orders ADD PaymentMethod NVARCHAR(50) NULL;
            END
        `);

        return pool;
    })
    .catch(err => {
        console.error('❌ Database Connection Failed:', err.message);
        return null;
    });

// --- RBAC Middleware ---
const authenticateAdmin = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: "Authentication required" });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: "Invalid or expired token" });
        req.user = user;
        next();
    });
};

const authorize = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: "Access denied: Insufficient permissions" });
        }
        next();
    };
};

// --- User Auth Middleware (Optional) ---
const optionalUserAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return next();

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (!err) {
            req.user = user;
        }
        // If error (expired/invalid), we just proceed as anonymous (req.user undefined)
        next();
    });
};

// --- User Authentication Middleware ---
const authenticateUser = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: "Authentication required" });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: "Invalid or expired token" });
        req.user = user;
        next();
    });
};

// --- Push Notification Helper ---
async function sendPushNotification(expoPushToken, title, body) {
    if (!expoPushToken) return;
    const message = {
        to: expoPushToken,
        sound: 'default',
        title: title,
        body: body,
    };

    try {
        await fetch('https://exp.host/--/api/v2/push/send', {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Accept-encoding': 'gzip, deflate',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(message),
        });
    } catch (error) {
        console.error('Error sending push notification:', error);
    }
}

// 1. Get Products
app.get('/products', optionalUserAuth, async (req, res) => {
    try {
        const { category } = req.query;
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        // Determine Discount
        let discount = 0;
        let userTier = 'Regular';

        if (req.user && req.user.id) {
            const userRes = await pool.request().input('uid', sql.Int, req.user.id).query("SELECT Tier FROM dbo.LHA_Users WHERE UserId = @uid");
            if (userRes.recordset.length > 0) {
                const dbTier = (userRes.recordset[0].Tier || 'Regular').trim();
                const tiersMap = { 'Regular': 0, 'Silver': 0.05, 'Gold': 0.10, 'VIP': 0.15 };

                // Case-insensitive lookup to ensure "silver" matches "Silver"
                const matchedKey = Object.keys(tiersMap).find(k => k.toLowerCase() === dbTier.toLowerCase()) || 'Regular';

                userTier = matchedKey;
                discount = tiersMap[matchedKey] || 0;
            }
        }

        let request = pool.request();
        let query = `SELECT * FROM dbo.LHA_ProdList`;

        if (category && category !== 'All') {
            query += ` WHERE ProdCategory = @category`;
            request.input('category', sql.NVarChar, category);
        }

        let result = await request.query(query);
        const products = result.recordset.map(record => {
            let imageBase64 = null;
            if (record.ProdImage) imageBase64 = `data:image/jpeg;base64,${record.ProdImage.toString('base64')}`;

            const originalPrice = record.ProdPrice;
            const discountedPrice = originalPrice * (1 - discount);

            return {
                ...record,
                ProdImage: imageBase64,
                OriginalPrice: originalPrice,
                DiscountedPrice: discountedPrice,
                UserTier: userTier,
                DiscountPct: discount
            };
        });
        res.json(products);
    } catch (err) {
        console.error("DATABASE ERROR (Products):", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 1.1 Get Categories
app.get('/categories', async (req, res) => {
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });
        let result = await pool.request().query(`SELECT DISTINCT ProdCategory FROM dbo.LHA_ProdList WHERE ProdCategory IS NOT NULL AND ProdCategory <> ''`);
        res.json(result.recordset.map(r => r.ProdCategory));
    } catch (err) {
        console.error("DATABASE ERROR (Categories):", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 2. Admin Get Orders (Enhanced with Filter & Search)
app.get('/admin/orders', authenticateAdmin, authorize(['superadmin', 'order_manager']), async (req, res) => {
    try {
        const { status, search } = req.query;
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        // Join with LHA_Users to get the customer name (Username)
        let query = `SELECT o.*, u.Username as CustomerEmail 
                     FROM dbo.LHA_Orders o
                     LEFT JOIN dbo.LHA_Users u ON o.UserId = u.UserId
                     WHERE 1=1`;
        const request = pool.request();

        if (status && status !== 'All') {
            query += ` AND OrderStatus = @status`;
            request.input('status', sql.NVarChar, status);
        }

        if (search) {
            query += ` AND (CAST(OrderId AS NVARCHAR) LIKE @search OR CAST(TotalAmount AS NVARCHAR) LIKE @search)`;
            request.input('search', sql.NVarChar, `%${search}%`);
        }

        query += ` ORDER BY 
                CASE WHEN OrderStatus = 'Pending' THEN 1 
                     WHEN OrderStatus = 'Preparing' THEN 2 
                     ELSE 3 END, 
                OrderDate DESC`;

        let result = await request.query(query);
        res.json(result.recordset);
    } catch (err) {
        console.error("DATABASE ERROR (Admin):", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 2.1 Admin Metrics
app.get('/admin/metrics', authenticateAdmin, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        const request = pool.request();
        let dateFilter = "";

        if (startDate && endDate) {
            dateFilter = " AND CAST(OrderDate AS DATE) BETWEEN @startDate AND @endDate";
            request.input('startDate', sql.Date, startDate);
            request.input('endDate', sql.Date, endDate);
        }

        const result = await request.query(`
            SELECT 
                (SELECT COUNT(*) FROM dbo.LHA_Orders WHERE 1=1 ${dateFilter}) as TotalOrders,
                (SELECT ISNULL(SUM(TotalAmount), 0) FROM dbo.LHA_Orders WHERE OrderStatus = 'Delivered' ${dateFilter}) as TotalSales,
                (SELECT COUNT(*) FROM dbo.LHA_Orders WHERE OrderStatus = 'Pending' ${dateFilter}) as PendingOrders,
                (SELECT COUNT(*) FROM dbo.LHA_ProdList WHERE ProdAvailStock < 10) as LowStock
        `);

        res.json(result.recordset[0]);
    } catch (err) {
        console.error("METRICS ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 3. Checkout
app.post('/checkout', async (req, res) => {
    const { userId, items, shippingAddress, contactNumber, paymentMethod } = req.body;
    let transaction;
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });
        transaction = new sql.Transaction(pool);
        await transaction.begin();

        // 1. Calculate Total Server-Side
        const userRes = await new sql.Request(transaction)
            .input('uid', sql.Int, userId)
            .query("SELECT Tier FROM dbo.LHA_Users WHERE UserId = @uid");

        const dbTier = (userRes.recordset[0]?.Tier || 'Regular').trim();
        const tiersMap = { 'Regular': 0, 'Silver': 0.05, 'Gold': 0.10, 'VIP': 0.15 };

        // Case-insensitive lookup
        const matchedKey = Object.keys(tiersMap).find(k => k.toLowerCase() === dbTier.toLowerCase()) || 'Regular';
        const userTier = matchedKey;
        const discount = tiersMap[matchedKey] || 0;

        let calculatedTotal = 0;

        for (const item of items) {
            const prodRes = await new sql.Request(transaction)
                .input('pid', sql.Int, item.ProdId)
                .query("SELECT ProdPrice FROM dbo.LHA_ProdList WHERE ProdId = @pid");

            if (prodRes.recordset.length > 0) {
                calculatedTotal += prodRes.recordset[0].ProdPrice * (item.orderQty || item.qty);
            }
        }

        const finalTotal = calculatedTotal * (1 - discount);
        const request = new sql.Request(transaction);

        await request
            .input('total', sql.Float, finalTotal)
            .input('status', sql.NVarChar, 'Pending')
            .input('uid', sql.Int, userId)
            .input('details', sql.NVarChar(sql.MAX), JSON.stringify(items))
            .input('shippingAddress', sql.NVarChar, shippingAddress || '')
            .input('contactNumber', sql.NVarChar, contactNumber || '')
            .input('paymentMethod', sql.NVarChar, paymentMethod || 'Cash on Delivery')
            .query(`INSERT INTO dbo.LHA_Orders (UserId, TotalAmount, OrderStatus, OrderDate, OrderDetailsJSON, ShippingAddress, ContactNumber, PaymentMethod) 
                    VALUES (@uid, @total, @status, GETDATE(), @details, @shippingAddress, @contactNumber, @paymentMethod)`);

        // 2. Clear User's Cart (Only the items that were purchased)
        if (userId && items && items.length > 0) {
            for (const item of items) {
                const deleteReq = new sql.Request(transaction);
                await deleteReq
                    .input('uid', sql.Int, userId)
                    .input('pid', sql.Int, item.ProdId)
                    .query('DELETE FROM dbo.LHA_Cart WHERE UserId = @uid AND ProdId = @pid');
            }
        }

        await transaction.commit();
        res.status(200).json({ message: "Order placed successfully" });
    } catch (err) {
        if (transaction) await transaction.rollback();
        console.error("DATABASE ERROR (Checkout):", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 3.1 Get Orders for a User (Mobile App)
app.get('/orders/:userId', async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);
        if (isNaN(userId)) return res.status(400).json({ message: "Invalid user ID" });

        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        const result = await pool.request()
            .input('uid', sql.Int, userId)
            .query(`
                SELECT OrderId, UserId, TotalAmount, OrderStatus, OrderDate,
                       OrderDetailsJSON, ShippingAddress, ContactNumber, PaymentMethod
                FROM dbo.LHA_Orders
                WHERE UserId = @uid
                ORDER BY OrderDate DESC
            `);

        const orders = result.recordset.map(order => ({
            ...order,
            OrderItems: (() => {
                try { return JSON.parse(order.OrderDetailsJSON || '[]'); }
                catch { return []; }
            })(),
        }));

        res.json(orders);
    } catch (err) {
        console.error("DATABASE ERROR (Orders):", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 4. Improved Approve Order with Transaction logic
app.post('/admin/approve-order/:id', authenticateAdmin, authorize(['superadmin', 'order_manager']), async (req, res) => {
    let transaction;
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        transaction = new sql.Transaction(pool);
        await transaction.begin();
        const request = new sql.Request(transaction);

        // Fetch Order Details
        const orderRes = await request
            .input('oid', sql.Int, req.params.id)
            .query("SELECT OrderDetailsJSON, OrderStatus FROM dbo.LHA_Orders WHERE OrderId = @oid");

        if (orderRes.recordset.length === 0) throw new Error("Order not found");
        if (orderRes.recordset[0].OrderStatus !== 'Pending') throw new Error("Order already processed");

        const items = JSON.parse(orderRes.recordset[0].OrderDetailsJSON);

        // Deduct Stocks
        for (let item of items) {
            // Use a new request instance for each item to keep parameters clean
            const stockReq = new sql.Request(transaction);
            await stockReq
                .input('pid', sql.Int, item.ProdId)
                .input('qty', sql.Int, item.orderQty || item.qty)
                .query('UPDATE dbo.LHA_ProdList SET ProdAvailStock = ProdAvailStock - @qty WHERE ProdId = @pid');
        }

        // Update Order Status
        await request
            .input('finalOid', sql.Int, req.params.id)
            .query("UPDATE dbo.LHA_Orders SET OrderStatus = 'Preparing' WHERE OrderId = @finalOid");

        // Fetch user's push token to send notification
        const userReq = new sql.Request(transaction);
        const userRes = await userReq
            .input('fetchOid', sql.Int, req.params.id)
            .query("SELECT u.ExpoPushToken FROM dbo.LHA_Orders o JOIN dbo.LHA_Users u ON o.UserId = u.UserId WHERE o.OrderId = @fetchOid");

        if (userRes.recordset.length > 0 && userRes.recordset[0].ExpoPushToken) {
            sendPushNotification(userRes.recordset[0].ExpoPushToken, 'Order Approved 🎉', 'Your order is now being prepared!');
        }

        await transaction.commit();
        res.status(200).json({ message: "Order approved successfully" });

    } catch (err) {
        if (transaction) await transaction.rollback();
        console.error("APPROVE ERROR:", err.message);
        res.status(500).json({ message: err.message });
    }
});

// 4.0.1 Admin: Reject Order
app.post('/admin/reject-order/:id', authenticateAdmin, authorize(['superadmin', 'order_manager']), async (req, res) => {
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        const request = pool.request();
        // Check if order is pending
        const orderRes = await request
            .input('oid', sql.Int, req.params.id)
            .query("SELECT OrderStatus FROM dbo.LHA_Orders WHERE OrderId = @oid");

        if (orderRes.recordset.length === 0) return res.status(404).json({ message: "Order not found" });
        if (orderRes.recordset[0].OrderStatus !== 'Pending') return res.status(400).json({ message: "Only pending orders can be rejected" });

        // Update status
        await request
            .input('id', sql.Int, req.params.id)
            .query("UPDATE dbo.LHA_Orders SET OrderStatus = 'Rejected' WHERE OrderId = @id");

        // Fetch user's push token to send notification
        const userRes = await request
            .input('fetchOid', sql.Int, req.params.id)
            .query("SELECT u.ExpoPushToken FROM dbo.LHA_Orders o JOIN dbo.LHA_Users u ON o.UserId = u.UserId WHERE o.OrderId = @fetchOid");

        if (userRes.recordset.length > 0 && userRes.recordset[0].ExpoPushToken) {
            sendPushNotification(userRes.recordset[0].ExpoPushToken, 'Order Update', 'Your order has been rejected. Please contact support.');
        }

        res.json({ message: "Order rejected successfully" });
    } catch (err) {
        console.error("REJECT ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 4.1 Admin: Update Order Status (e.g. to Delivered)
app.post('/admin/update-order-status/:id', authenticateAdmin, authorize(['superadmin', 'order_manager']), async (req, res) => {
    const { status } = req.body;
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });
        await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('status', sql.NVarChar, status)
            .query("UPDATE dbo.LHA_Orders SET OrderStatus = @status WHERE OrderId = @id");

        // Fetch user's push token to send notification
        const userRes = await pool.request()
            .input('fetchOid', sql.Int, req.params.id)
            .query("SELECT u.ExpoPushToken FROM dbo.LHA_Orders o JOIN dbo.LHA_Users u ON o.UserId = u.UserId WHERE o.OrderId = @fetchOid");

        if (userRes.recordset.length > 0 && userRes.recordset[0].ExpoPushToken) {
            sendPushNotification(userRes.recordset[0].ExpoPushToken, 'Order Update', `Your order status has been updated to: ${status}`);
        }

        res.json({ message: "Order status updated successfully" });
    } catch (err) {
        console.error("UPDATE STATUS ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// In-memory store for pending verifications. In production, use a database or Redis.
const pendingVerifications = {}; // { 'email': { code, hashedPassword, firstName, lastName, expires } }

// 5. Signup - Step 1: Send verification code
app.post('/signup', async (req, res) => {
    const { firstName, lastName, email, password } = req.body;

    if (!email || !email.endsWith('@gmail.com')) {
        return res.status(400).json({ message: "Please use a valid Gmail address." });
    }
    try {
        let pool = await poolPromise;
        if (!pool) {
            return res.status(500).json({ message: "Database connection failed" });
        }

        // Check if user already exists and is verified
        const check = await pool.request()
            .input('username', sql.NVarChar, email)
            .query('SELECT * FROM dbo.LHA_Users WHERE Username = @username');

        if (check.recordset.length > 0) {
            return res.status(400).json({ message: "An account with this email already exists." });
        }

        // Generate 6-digit verification code
        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedPassword = await bcrypt.hash(password, 10);
        const expiry = Date.now() + 10 * 60 * 1000; // 10 minutes

        // Store for verification
        pendingVerifications[email] = { code: verificationCode, hashedPassword, firstName, lastName, expires: expiry };

        const mailOptions = {
            from: '"Lance Souvenirs" <no-reply@lancesouvenirs.com>',
            to: email,
            subject: 'Your Verification Code',
            html: `
                <h3>Welcome to Lance Souvenirs!</h3>
                <p>Your verification code is:</p>
                <h1 style="font-size: 2.5rem; letter-spacing: 0.5rem; margin: 1rem 0;">${verificationCode}</h1>
                <p>This code will expire in 10 minutes.</p>
            `
        };

        await transporter.sendMail(mailOptions);

        res.status(200).json({ message: "Verification code sent to your email." });

    } catch (err) {
        console.error("SIGNUP STEP 1 ERROR:", err.message);
        res.status(500).json({ message: "Failed to send verification code." });
    }
});

// 5.1 Signup - Step 2: Verify code and create user
app.post('/signup/verify', async (req, res) => {
    const { email, code } = req.body;

    if (!email || !code) {
        return res.status(400).json({ message: "Email and verification code are required." });
    }

    const verificationData = pendingVerifications[email];

    if (!verificationData) {
        return res.status(400).json({ message: "No pending verification for this email. Please sign up again." });
    }

    if (Date.now() > verificationData.expires) {
        delete pendingVerifications[email];
        return res.status(400).json({ message: "Verification code has expired. Please sign up again." });
    }

    if (verificationData.code !== code) {
        return res.status(400).json({ message: "Invalid verification code." });
    }

    // Verification successful, create user
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        await pool.request()
            .input('username', sql.NVarChar, email)
            .input('password', sql.NVarChar, verificationData.hashedPassword)
            .input('firstName', sql.NVarChar, verificationData.firstName)
            .input('lastName', sql.NVarChar, verificationData.lastName)
            .query('INSERT INTO dbo.LHA_Users (Username, Password, FirstName, LastName) VALUES (@username, @password, @firstName, @lastName)');

        // Clean up
        delete pendingVerifications[email];

        res.status(201).json({ message: "Account created successfully! You can now log in." });
    } catch (err) {
        console.error("SIGNUP STEP 2 ERROR:", err.message);
        // Clean up on error as well
        delete pendingVerifications[email];
        res.status(500).json({ message: "Failed to create user account." });
    }
});

// 6. Login
app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        let pool = await poolPromise;
        if (!pool) {
            return res.status(500).json({ message: "Database connection failed" });
        }

        const result = await pool.request()
            .input('username', sql.NVarChar, email)
            .query('SELECT * FROM dbo.LHA_Users WHERE Username = @username');

        if (result.recordset.length > 0) {
            const user = result.recordset[0];
            // Compare hashed password
            const match = await bcrypt.compare(password, user.Password);
            if (match) {
                const token = jwt.sign({ id: user.UserId, email: user.Username }, JWT_SECRET, { expiresIn: '24h' });
                res.json({ message: "Login successful", token, user: { id: user.UserId, email: user.Username, firstName: user.FirstName } });
            } else {
                res.status(401).json({ message: "Invalid credentials" });
            }
        } else {
            res.status(401).json({ message: "Invalid credentials" });
        }
    } catch (err) {
        console.error("LOGIN ERROR:", err.message);
        res.status(500).json({ message: err.message });
    }
});

// 6.2 Change Password (User)
app.post('/user/change-password', authenticateUser, async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!oldPassword || !newPassword) return res.status(400).json({ message: "Both fields are required" });

    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        // Get current password
        const result = await pool.request()
            .input('uid', sql.Int, userId)
            .query('SELECT Password FROM dbo.LHA_Users WHERE UserId = @uid');

        if (result.recordset.length === 0) return res.status(404).json({ message: "User not found" });

        const user = result.recordset[0];
        const match = await bcrypt.compare(oldPassword, user.Password);

        if (!match) return res.status(401).json({ message: "Incorrect old password" });

        // Update password
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await pool.request()
            .input('uid', sql.Int, userId)
            .input('p', sql.NVarChar, hashedPassword)
            .query('UPDATE dbo.LHA_Users SET Password = @p WHERE UserId = @uid');

        res.json({ message: "Password updated successfully" });
    } catch (err) {
        console.error("CHANGE PASSWORD ERROR:", err.message);
        res.status(500).json({ message: err.message });
    }
});

// 6.2.1 Register Push Token
app.post('/user/push-token', authenticateUser, async (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(400).json({ message: "Token is required" });
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });
        await pool.request()
            .input('uid', sql.Int, req.user.id)
            .input('token', sql.NVarChar, token)
            .query('UPDATE dbo.LHA_Users SET ExpoPushToken = @token WHERE UserId = @uid');
        res.json({ message: "Push token registered successfully" });
    } catch (err) {
        console.error("PUSH TOKEN ERROR:", err.message);
        res.status(500).json({ message: err.message });
    }
});

// 6.3 Forgot Password (Mock)
app.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    try {
        let pool = await poolPromise;
        // Check if user exists
        const result = await pool.request()
            .input('email', sql.NVarChar, email)
            .query("SELECT UserId, Username FROM dbo.LHA_Users WHERE Username = @email");

        if (result.recordset.length === 0) {
            // Security: Don't reveal if user exists
            return res.json({ message: "If an account exists with this email, a reset link has been sent." });
        }

        const user = result.recordset[0];

        // Generate Reset Token (1 hour expiration)
        const resetToken = jwt.sign({ id: user.UserId, email: user.Username, type: 'reset' }, JWT_SECRET, { expiresIn: '1h' });

        // Link to frontend reset page (Update the URL to match your frontend host)
        // Assuming login.html handles the reset logic via query param
        const resetLink = `http://localhost:3000/login.html?resetToken=${resetToken}`;

        const mailOptions = {
            from: '"Lance Souvenirs" <no-reply@lancesouvenirs.com>',
            to: email,
            subject: 'Password Reset Request',
            html: `
                <h3>Password Reset</h3>
                <p>You requested a password reset. Click the link below to reset your password:</p>
                <a href="${resetLink}">Reset Password</a>
                <p>This link expires in 1 hour.</p>
            `
        };

        await transporter.sendMail(mailOptions);
        res.json({ message: "If an account exists with this email, a reset link has been sent." });

    } catch (err) {
        console.error("FORGOT PASSWORD ERROR:", err.message);
        res.status(500).json({ message: "Error sending email" });
    }
});

// 6.4 Reset Password Confirm
app.post('/reset-password-confirm', async (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ message: "Token and new password required" });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded.type !== 'reset') return res.status(400).json({ message: "Invalid token type" });

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        let pool = await poolPromise;
        await pool.request()
            .input('uid', sql.Int, decoded.id)
            .input('p', sql.NVarChar, hashedPassword)
            .query('UPDATE dbo.LHA_Users SET Password = @p WHERE UserId = @uid');

        res.json({ message: "Password reset successfully. You can now login." });
    } catch (err) {
        return res.status(400).json({ message: "Invalid or expired token" });
    }
});

// 6.1 Admin Login
app.post('/admin/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        // 1. Check if Admin Users table is empty (First Run / Setup Mode)
        const countRes = await pool.request().query('SELECT COUNT(*) as count FROM dbo.LHA_AdminUsers');
        if (countRes.recordset[0].count === 0) {
            // Create the first user as SuperAdmin automatically
            const hashedPassword = await bcrypt.hash(password, 10);
            await pool.request()
                .input('u', sql.NVarChar, username)
                .input('p', sql.NVarChar, hashedPassword)
                .query("INSERT INTO dbo.LHA_AdminUsers (Username, PasswordHash, Role) VALUES (@u, @p, 'superadmin')");

            const token = jwt.sign({ username, role: 'superadmin' }, JWT_SECRET, { expiresIn: '8h' });
            return res.json({ token, role: 'superadmin', message: "Superadmin created & logged in" });
        }

        // 2. Normal Login
        const result = await pool.request()
            .input('u', sql.NVarChar, username)
            .query("SELECT * FROM dbo.LHA_AdminUsers WHERE Username = @u");

        const user = result.recordset[0];
        if (!user || !(await bcrypt.compare(password, user.PasswordHash))) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign({ id: user.AdminId, username: user.Username, role: user.Role }, JWT_SECRET, { expiresIn: '8h' });
        res.json({ token, role: user.Role, message: "Login successful" });
    } catch (err) {
        console.error("ADMIN LOGIN ERROR:", err.message);
        res.status(500).json({ message: err.message });
    }
});

// 7. Get Cart
app.get('/cart/:userId', async (req, res) => {
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });
        const result = await pool.request()
            .input('uid', sql.Int, req.params.userId)
            .query(`
                SELECT c.ProdId, c.Qty as orderQty, p.ProdName, p.ProdPrice, p.ProdImage, p.ProdAvailStock
                FROM dbo.LHA_Cart c
                JOIN dbo.LHA_ProdList p ON c.ProdId = p.ProdId
                WHERE c.UserId = @uid
            `);

        const cartItems = result.recordset.map(record => {
            let imageBase64 = null;
            if (record.ProdImage) imageBase64 = `data:image/jpeg;base64,${record.ProdImage.toString('base64')}`;
            return { ...record, ProdImage: imageBase64 };
        });
        res.json(cartItems);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 8. Add to Cart (Upsert)
app.post('/cart/add', async (req, res) => {
    const { userId, prodId, qty } = req.body;
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        const request = pool.request();

        // 1. Check Stock Availability First
        const stockCheck = await request
            .input('checkPid', sql.Int, prodId)
            .query('SELECT ProdAvailStock, ProdName FROM dbo.LHA_ProdList WHERE ProdId = @checkPid');

        if (stockCheck.recordset.length === 0) return res.status(404).json({ message: "Product not found" });

        const product = stockCheck.recordset[0];
        if (qty > product.ProdAvailStock) {
            return res.status(400).json({ message: `Only ${product.ProdAvailStock} items left in stock` });
        }

        // 2. Proceed to Upsert
        await request
            .input('uid', sql.Int, userId)
            .input('pid', sql.Int, prodId)
            .input('quantity', sql.Int, qty)
            .query(`
                UPDATE dbo.LHA_Cart SET Qty = Qty + @quantity WHERE UserId = @uid AND ProdId = @pid;
                IF @@ROWCOUNT = 0 
                INSERT INTO dbo.LHA_Cart (UserId, ProdId, Qty) VALUES (@uid, @pid, @quantity);
            `);
        res.json({ message: "Cart updated" });
    } catch (err) {
        console.error("CART ADD ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 9. Remove from Cart
app.post('/cart/remove', async (req, res) => {
    const { userId, prodId } = req.body;
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });
        await pool.request()
            .input('uid', sql.Int, userId)
            .input('pid', sql.Int, prodId)
            .query('DELETE FROM dbo.LHA_Cart WHERE UserId = @uid AND ProdId = @pid');
        res.json({ message: "Item removed" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 10. Get User Orders
app.get('/my-orders/:userId', async (req, res) => {
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });
        const result = await pool.request()
            .input('uid', sql.Int, req.params.userId)
            .query("SELECT * FROM dbo.LHA_Orders WHERE UserId = @uid ORDER BY OrderDate DESC");
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 10.1 Get User Orders (Mobile App)
app.get('/orders/:userId', authenticateUser, async (req, res) => {
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        const result = await pool.request()
            .input('uid', sql.Int, req.params.userId)
            .query(`SELECT * FROM dbo.LHA_Orders 
                    WHERE UserId = @uid 
                    ORDER BY OrderDate DESC`);

        res.json(result.recordset);
    } catch (err) {
        console.error("GET ORDERS ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// --- NEW ADMIN INVENTORY ENDPOINTS ---

// 11. Admin: Add Product
app.post('/admin/product', authenticateAdmin, authorize(['superadmin', 'inventory_manager']), async (req, res) => {
    const { name, category, price, stock, image } = req.body;
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });
        let imageBuffer = null;
        if (image) {
            // Expecting "data:image/jpeg;base64,..."
            const base64Data = image.split(';base64,').pop();
            imageBuffer = Buffer.from(base64Data, 'base64');
        }

        await pool.request()
            .input('name', sql.NVarChar, name)
            .input('category', sql.NVarChar, category)
            .input('price', sql.Float, price)
            .input('stock', sql.Int, stock)
            .input('image', sql.VarBinary(sql.MAX), imageBuffer)
            .query(`INSERT INTO dbo.LHA_ProdList (ProdName, ProdCategory, ProdPrice, ProdAvailStock, ProdImage) 
                    VALUES (@name, @category, @price, @stock, @image)`);

        res.json({ message: "Product added successfully" });
    } catch (err) {
        console.error("ADD PRODUCT ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 12. Admin: Update Product
app.put('/admin/product/:id', authenticateAdmin, authorize(['superadmin', 'inventory_manager']), async (req, res) => {
    // Use nullish coalescing to handle 0 values correctly and fallback to DB column names
    const name = req.body.name ?? req.body.ProdName;
    const category = req.body.category ?? req.body.ProdCategory;
    const price = req.body.price ?? req.body.ProdPrice;
    const stock = req.body.stock ?? req.body.ProdAvailStock;
    const image = req.body.image ?? req.body.ProdImage;

    const prodId = req.params.id;
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });
        let query = `UPDATE dbo.LHA_ProdList SET 
                     ProdName = @name, 
                     ProdCategory = @category, 
                     ProdPrice = @price, 
                     ProdAvailStock = @stock`;

        const request = pool.request()
            .input('id', sql.Int, prodId)
            .input('name', sql.NVarChar, name)
            .input('category', sql.NVarChar, category)
            .input('price', sql.Float, price)
            .input('stock', sql.Int, stock);

        if (image) {
            const base64Data = image.split(';base64,').pop();
            const imageBuffer = Buffer.from(base64Data, 'base64');
            query += `, ProdImage = @image`;
            request.input('image', sql.VarBinary(sql.MAX), imageBuffer);
        }

        query += ` WHERE ProdId = @id`;

        await request.query(query);
        res.json({ message: "Product updated successfully" });
    } catch (err) {
        console.error("UPDATE PRODUCT ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 13. Admin: Delete Product
app.delete('/admin/product/:id', authenticateAdmin, authorize(['superadmin', 'inventory_manager']), async (req, res) => {
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });
        await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('DELETE FROM dbo.LHA_ProdList WHERE ProdId = @id');
        res.json({ message: "Product deleted successfully" });
    } catch (err) {
        console.error("DELETE PRODUCT ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 14. Admin: Get All Admin Users (Superadmin only)
app.get('/admin/users', authenticateAdmin, authorize(['superadmin']), async (req, res) => {
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });
        const result = await pool.request().query("SELECT AdminId, Username, Role FROM dbo.LHA_AdminUsers");
        res.json(result.recordset);
    } catch (err) {
        console.error("GET ADMINS ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 15. Admin: Create New Admin User (Superadmin only)
app.post('/admin/create-user', authenticateAdmin, authorize(['superadmin']), async (req, res) => {
    const { username, password, role } = req.body;
    if (!username || !password || !role) return res.status(400).json({ message: "All fields required" });

    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        // Check if username exists
        const check = await pool.request()
            .input('u', sql.NVarChar, username)
            .query("SELECT * FROM dbo.LHA_AdminUsers WHERE Username = @u");

        if (check.recordset.length > 0) return res.status(400).json({ message: "Username already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.request()
            .input('u', sql.NVarChar, username)
            .input('p', sql.NVarChar, hashedPassword)
            .input('r', sql.NVarChar, role)
            .query("INSERT INTO dbo.LHA_AdminUsers (Username, PasswordHash, Role) VALUES (@u, @p, @r)");

        res.json({ message: "Admin user created successfully" });
    } catch (err) {
        console.error("CREATE ADMIN ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 16. Admin: Delete Admin User (Superadmin only)
app.delete('/admin/user/:id', authenticateAdmin, authorize(['superadmin']), async (req, res) => {
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        await pool.request()
            .input('id', sql.Int, req.params.id)
            .query("DELETE FROM dbo.LHA_AdminUsers WHERE AdminId = @id");

        res.json({ message: "Admin user deleted successfully" });
    } catch (err) {
        console.error("DELETE ADMIN ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 17. Admin: Get Customers (Superadmin & Order Manager)
app.get('/admin/customers', authenticateAdmin, authorize(['superadmin', 'order_manager']), async (req, res) => {
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });
        const result = await pool.request().query("SELECT UserId, Username, Tier FROM dbo.LHA_Users");
        res.json(result.recordset);
    } catch (err) {
        console.error("GET CUSTOMERS ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 18. Admin: Update Customer Tier
app.put('/admin/customer/:id/tier', authenticateAdmin, authorize(['superadmin', 'order_manager']), async (req, res) => {
    const { tier } = req.body;
    const { id } = req.params;
    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        await pool.request()
            .input('uid', sql.Int, id)
            .input('tier', sql.NVarChar, tier)
            .query("UPDATE dbo.LHA_Users SET Tier = @tier WHERE UserId = @uid");

        res.json({ message: "Tier updated successfully" });
    } catch (err) {
        console.error("UPDATE TIER ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 19. Admin: Bulk Update Customer Tier
app.put('/admin/customers/bulk-tier', authenticateAdmin, authorize(['superadmin', 'order_manager']), async (req, res) => {
    const { userIds, tier } = req.body;
    if (!userIds || !Array.isArray(userIds) || userIds.length === 0 || !tier) {
        return res.status(400).json({ message: "Invalid request data" });
    }

    try {
        let pool = await poolPromise;
        if (!pool) return res.status(500).json({ message: "Database connection failed" });

        const sanitizedIds = userIds.map(id => parseInt(id)).filter(id => !isNaN(id));
        if (sanitizedIds.length === 0) return res.status(400).json({ message: "No valid user IDs provided" });

        const idsString = sanitizedIds.join(',');
        await pool.request().input('tier', sql.NVarChar, tier).query(`UPDATE dbo.LHA_Users SET Tier = @tier WHERE UserId IN (${idsString})`);

        res.json({ message: "Tiers updated successfully" });
    } catch (err) {
        console.error("BULK UPDATE TIER ERROR:", err.message);
        res.status(500).json({ error: err.message });
    }
});

app.listen(3000, () => console.log('✅ Server running on http://localhost:3000'));