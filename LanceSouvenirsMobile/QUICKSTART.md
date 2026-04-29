# Quick Start Guide - Lance Souvenirs Mobile App

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies (2 minutes)
```bash
cd "c:\Users\Encir Jhun\OneDrive\Desktop\Web App\LanceSouvenirsMobile"
npm install
```

### Step 2: Update API URL (1 minute)
Open `src\constants\index.js` and change:
```javascript
export const API_BASE_URL = 'http://YOUR_COMPUTER_IP:3000';
```

**How to find your IP address:**
- Windows: Open Command Prompt and type `ipconfig`
- Look for "IPv4 Address" (e.g., 192.168.1.100)
- Use this IP: `http://192.168.1.100:3000`

### Step 3: Start Backend Server
Make sure your backend server is running:
```bash
cd "c:\Users\Encir Jhun\OneDrive\Desktop\Web App"
node server.js
```

### Step 4: Start Mobile App (1 minute)
```bash
cd "c:\Users\Encir Jhun\OneDrive\Desktop\Web App\LanceSouvenirsMobile"
npm start
```

### Step 5: Test on Phone (1 minute)
1. Install "Expo Go" app from App Store or Google Play
2. Scan the QR code shown in terminal
3. App will load on your phone!

## 📱 Optional: Add Backend Endpoint for Orders

Add this to your `server.js` to enable order history on mobile:

```javascript
// Get user orders
app.get('/orders/:userId', authenticateUser, async (req, res) => {
  try {
    const pool = await poolPromise;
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
```

## 🎉 You're Done!

Your mobile app is now running. You can:
- ✅ Login with existing accounts
- ✅ Browse products
- ✅ Add items to cart
- ✅ Checkout
- ✅ View orders (after adding endpoint)

## 🚀 Next Steps

### For Production:
1. Generate app icons (use online generators)
2. Update `app.json` with your branding
3. Build APK: `npx expo build:android`
4. Build IPA: `npx expo build:ios`

### Customization:
- Colors: `src\constants\index.js`
- App name: `app.json`
- Features: Add new screens in `src\screens`

## 🐛 Common Issues

**Can't connect to backend?**
- Use computer's IP, not localhost
- Check backend is running
- Verify firewall allows connections

**QR code not working?**
- Try typing the URL manually in Expo Go
- Restart the server with `npm start`

**App crashes?**
- Check terminal for errors
- Clear cache: `npm start -- --clear`
