import apiClient from './api';

export const productService = {
    // Get all products with optional category filter
    async getProducts(category = null) {
        const params = category && category !== 'All' ? { category } : {};
        const response = await apiClient.get('/products', { params });
        return response.data;
    },

    // Get categories
    async getCategories() {
        const response = await apiClient.get('/categories');
        return response.data;
    },

    // Search products (client-side filtering)
    searchProducts(products, searchTerm) {
        if (!searchTerm) return products;
        const term = searchTerm.toLowerCase();
        return products.filter(
            (product) =>
                product.ProdName?.toLowerCase().includes(term) ||
                product.ProdDesc?.toLowerCase().includes(term) ||
                product.ProdCategory?.toLowerCase().includes(term)
        );
    },
};
