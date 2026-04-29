import React, { createContext, useState, useEffect, useContext } from 'react';
import { cartService } from '../services/cart';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        if (user?.id) {
            loadCart();
        } else {
            setCartItems([]);
        }
    }, [user]);

    const loadCart = async () => {
        if (!user?.id) return;

        setIsLoading(true);
        try {
            const items = await cartService.getCart(user.id);
            setCartItems(items);
        } catch (error) {
            console.error('Load cart error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const addToCart = async (prodId, qty = 1) => {
        if (!user?.id) return;

        try {
            await cartService.addToCart(user.id, prodId, qty);
            await loadCart();
            return true;
        } catch (error) {
            console.error('Add to cart error:', error);
            throw error;
        }
    };

    const removeFromCart = async (prodId) => {
        if (!user?.id) return;

        try {
            await cartService.removeFromCart(user.id, prodId);
            await loadCart();
        } catch (error) {
            console.error('Remove from cart error:', error);
            throw error;
        }
    };

    const getCartTotal = () => {
        const userTier = user?.tier || 'Regular';
        return cartService.calculateTotal(cartItems, userTier);
    };

    const clearCart = () => {
        setCartItems([]);
    };

    return (
        <CartContext.Provider
            value={{
                cartItems,
                isLoading,
                addToCart,
                removeFromCart,
                loadCart,
                getCartTotal,
                clearCart,
                cartCount: cartItems.length,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within CartProvider');
    }
    return context;
};
