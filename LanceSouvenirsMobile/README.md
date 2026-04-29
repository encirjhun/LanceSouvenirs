# Lance Souvenirs Mobile App

A React Native mobile application for iOS and Android, built with Expo, for the Lance Souvenirs e-commerce platform.

## 🚀 Features

- ✅ User authentication (Login/Signup with email verification)
- ✅ Product browsing with search and category filters
- ✅ Tier-based pricing system (Regular, Silver, Gold, VIP)
- ✅ Shopping cart with real-time updates
- ✅ Order placement and history
- ✅ User profile and settings
- ✅ Cross-platform (iOS & Android)

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14 or newer)
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your mobile device (available on App Store and Google Play)

## 🛠️ Setup Instructions

### 1. Install Dependencies

```bash
cd LanceSouvenirsMobile
npm install
```

### 2. Configure API URL

Edit `src/constants/index.js` and update the API_BASE_URL:

```javascript
export const API_BASE_URL = 'http://YOUR_SERVER_IP:3000';
```

**Important:** 
- For testing on a physical device, use your computer's IP address (not localhost)
- Make sure your backend server is running and accessible on your network
- Example: `http://192.168.1.100:3000`

### 3. Start the Development Server

```bash
npm start
# or
npx expo start
```

### 4. Run on Your Device

1. Open the Expo Go app on your phone
2. Scan the QR code from the terminal
3. The app will load on your device

## 📱 Testing the App

### Test Accounts
Use existing accounts from your web app, or create a new account through the mobile app.

### Features to Test
1. **Authentication**
   - Login with existing credentials
   - Sign up new account with email verification
   
2. **Products**
   - Browse all products
   - Filter by category
   - Search products
   - View tier-based discounts

3. **Shopping Cart**
   - Add/remove items
   - See tier discounts applied
   - Checkout

4. **Orders**
   - View order history
   - See order status

5. **Profile**
   - View user info
   - See membership tier
   - Logout

## 🏗️ Project Structure

```
LanceSouvenirsMobile/
├── App.js                      # Main app entry
├── app.json                    # Expo configuration
├── package.json                # Dependencies
├── src/
│   ├── components/             # Reusable UI components
│   │   ├── Button.js
│   │   ├── Input.js
│   │   ├── ProductCard.js
│   │   ├── CartItem.js
│   │   └── OrderCard.js
│   ├── context/                # React Context providers
│   │   ├── AuthContext.js
│   │   └── CartContext.js
│   ├── navigation/             # Navigation configuration
│   │   └── AppNavigator.js
│   ├── screens/                # App screens
│   │   ├── LoginScreen.js
│   │   ├── SignupScreen.js
│   │   ├── ProductsScreen.js
│   │   ├── CartScreen.js
│   │   ├── OrdersScreen.js
│   │   └── ProfileScreen.js
│   ├── services/               # API services
│   │   ├── api.js             # Axios client
│   │   ├── auth.js            # Auth endpoints
│   │   ├── products.js        # Product endpoints
│   │   ├── cart.js            # Cart endpoints
│   │   └── orders.js          # Order endpoints
│   └── constants/              # App constants
│       └── index.js           # Colors, config, etc.
```

## 🎨 Customization

### Theme Colors
Edit `src/constants/index.js` to customize colors:
```javascript
export const COLORS = {
  primary: '#0a3d62',
  accent: '#d63031',
  // ... more colors
};
```

### App Name and Icon
Edit `app.json` to change app metadata:
```json
{
  "expo": {
    "name": "Your App Name",
    "slug": "your-app-slug"
  }
}
```

## 📦 Building for Production

### Android (APK)

```bash
npx expo build:android
```

### iOS (IPA)

```bash
npx expo build:ios
```

**Note:** For iOS builds, you need an Apple Developer account.

## 🔄 API Endpoints Used

The app connects to the following backend endpoints:

- `POST /login` - User login
- `POST /signup` - User registration (step 1)
- `POST /signup/verify` - Email verification (step 2)
- `GET /products` - Fetch products
- `GET /categories` - Fetch categories
- `GET /cart/:userId` - Get user cart
- `POST /cart/add` - Add to cart
- `POST /cart/remove` - Remove from cart
- `POST /checkout` - Place order
- `GET /orders/:userId` - Get order history (needs to be added to backend)

### Backend Update Required

Add this endpoint to your `server.js`:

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

## 🐛 Troubleshooting

### Can't connect to backend
- Ensure backend server is running
- Use your computer's IP address, not localhost
- Check firewall settings
- Verify API_BASE_URL in `src/constants/index.js`

### App won't load
- Clear Expo cache: `npx expo start -c`
- Delete node_modules and reinstall: `rm -rf node_modules && npm install`

### Images not showing
- Ensure backend returns proper base64 image data
- Check image URLs in ProductCard component

## 📱 App Store Deployment

### Prepare Assets
- App icon (1024x1024)
- Splash screen
- Screenshots for different devices
- App description and keywords

### App Store (iOS)
1. Create app in App Store Connect
2. Build with `npx expo build:ios`
3. Upload to App Store Connect
4. Submit for review

### Google Play (Android)
1. Create app in Google Play Console
2. Build with `npx expo build:android`
3. Upload APK/AAB
4. Submit for review

## 📄 License

This project is part of the Lance Souvenirs e-commerce platform.

## 🤝 Support

For issues or questions, contact the development team.

---

**Made with ❤️ using React Native & Expo**
