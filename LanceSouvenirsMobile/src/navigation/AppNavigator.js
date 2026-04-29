import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

// Screens
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import ProductsScreen from '../screens/ProductsScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';
import CartScreen from '../screens/CartScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import OrdersScreen from '../screens/OrdersScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Icons (using emojis for simplicity)
import { Text } from 'react-native';
import { COLORS } from '../constants';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Tab Icon Component
const TabIcon = ({ icon, color }) => (
    <Text style={{ fontSize: 24 }}>{icon}</Text>
);

// Main Tab Navigator
const MainTabs = () => {
    const { cartCount } = useCart();

    return (
        <Tab.Navigator
            screenOptions={{
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.textMuted,
                tabBarStyle: {
                    paddingBottom: 10,
                    paddingTop: 6,
                    height: 68,
                    backgroundColor: COLORS.white,
                    elevation: 12,
                    shadowColor: '#1a202c',
                    shadowOffset: { width: 0, height: -4 },
                    shadowOpacity: 0.10,
                    shadowRadius: 12,
                    borderTopWidth: 0,
                },
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '700',
                    letterSpacing: 0.3,
                },
                tabBarIconStyle: {
                    marginBottom: -2,
                },
                headerStyle: {
                    backgroundColor: COLORS.primary,
                    elevation: 6,
                    shadowColor: COLORS.primaryDark,
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                },
                headerTintColor: COLORS.white,
                headerTitleStyle: {
                    fontWeight: '800',
                    fontSize: 18,
                    letterSpacing: 0.5,
                },
            }}
        >
            <Tab.Screen
                name="Products"
                component={ProductsScreen}
                options={{
                    title: 'Shop',
                    tabBarIcon: ({ color }) => <TabIcon icon="🏪" color={color} />,
                }}
            />
            <Tab.Screen
                name="Cart"
                component={CartScreen}
                options={{
                    tabBarBadge: cartCount > 0 ? cartCount : null,
                    tabBarIcon: ({ color }) => <TabIcon icon="🛒" color={color} />,
                }}
            />
            <Tab.Screen
                name="Orders"
                component={OrdersScreen}
                options={{
                    tabBarIcon: ({ color }) => <TabIcon icon="📦" color={color} />,
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    tabBarIcon: ({ color }) => <TabIcon icon="👤" color={color} />,
                }}
            />
        </Tab.Navigator>
    );
};

// Main App Stack (tabs + modal screens pushed on top)
const MainStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerStyle: {
                backgroundColor: COLORS.primary,
                elevation: 6,
                shadowColor: COLORS.primaryDark,
                shadowOpacity: 0.3,
                shadowRadius: 8,
            },
            headerTintColor: COLORS.white,
            headerTitleStyle: {
                fontWeight: '800',
                fontSize: 18,
                letterSpacing: 0.5,
            },
        }}
    >
        <Stack.Screen
            name="MainTabs"
            component={MainTabs}
            options={{ headerShown: false }}
        />
        <Stack.Screen
            name="ProductDetails"
            component={ProductDetailsScreen}
            options={{ title: 'Product Details' }}
        />
        <Stack.Screen
            name="Checkout"
            component={CheckoutScreen}
            options={{ title: 'Checkout' }}
        />
    </Stack.Navigator>
);

// Auth Stack Navigator
const AuthStack = () => (
    <Stack.Navigator
        screenOptions={{
            headerShown: false,
        }}
    >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
            options={{
                headerShown: true,
                title: 'Reset Password',
                headerStyle: { backgroundColor: COLORS.primary },
                headerTintColor: COLORS.white,
                headerTitleStyle: { fontWeight: '800', fontSize: 18 },
            }}
        />
    </Stack.Navigator>
);

// Main App Navigator
const AppNavigator = () => {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return null; // Could show a splash screen here
    }

    return (
        <NavigationContainer>
            {isAuthenticated ? <MainStack /> : <AuthStack />}
        </NavigationContainer>
    );
};

export default AppNavigator;
