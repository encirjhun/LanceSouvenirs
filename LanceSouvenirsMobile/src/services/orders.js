import apiClient from './api';

export const orderService = {
    // Place order (checkout)
    async placeOrder(userId, items) {
        const response = await apiClient.post('/checkout', {
            userId,
            items,
        });
        return response.data;
    },

    // Get user's order history
    async getOrders(userId) {
        // This endpoint needs to be added to the backend
        // For now, we'll use a placeholder
        try {
            const response = await apiClient.get(`/orders/${userId}`);
            return response.data;
        } catch (error) {
            // Return empty array if endpoint doesn't exist yet
            console.warn('Orders endpoint not available:', error.message);
            return [];
        }
    },

    // Get order status color
    getStatusColor(status) {
        const statusColors = {
            Pending: '#f39c12',
            Preparing: '#3498db',
            Delivered: '#27ae60',
            Rejected: '#e74c3c',
        };
        return statusColors[status] || '#95a5a6';
    },

    // Format order date
    formatOrderDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    },
};
