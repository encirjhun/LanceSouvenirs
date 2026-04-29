import apiClient from './api';

export const cartService = {
    // Get cart items for user
    async getCart(userId) {
        const response = await apiClient.get(`/cart/${userId}`);
        return response.data;
    },

    // Add item to cart
    async addToCart(userId, prodId, qty = 1) {
        const response = await apiClient.post('/cart/add', {
            userId,
            prodId,
            qty,
        });
        return response.data;
    },

    // Remove item from cart
    async removeFromCart(userId, prodId) {
        const response = await apiClient.post('/cart/remove', {
            userId,
            prodId,
        });
        return response.data;
    },

    // Calculate cart total with tier discount
    calculateTotal(cartItems, userTier = 'Regular') {
        const tierDiscounts = {
            Regular: 0,
            Silver: 0.05,
            Gold: 0.10,
            VIP: 0.15,
        };

        const discount = tierDiscounts[userTier] || 0;
        const subtotal = cartItems.reduce(
            (sum, item) => sum + item.ProdPrice * item.orderQty,
            0
        );
        const total = subtotal * (1 - discount);

        return {
            subtotal,
            discount: subtotal * discount,
            total,
            discountPercent: discount * 100,
        };
    },
};
