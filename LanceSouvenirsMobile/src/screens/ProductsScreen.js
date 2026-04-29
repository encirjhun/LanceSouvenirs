import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    ScrollView,
    RefreshControl,
} from 'react-native';
import { productService } from '../services/products';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { COLORS, SPACING, FONT_SIZES, RADIUS, SHADOWS } from '../constants';

const ProductsScreen = ({ navigation }) => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [categories, setCategories] = useState(['All']);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [hasError, setHasError] = useState(false);
    const { addToCart } = useCart();

    useEffect(() => { loadData(); }, []);
    useEffect(() => { filterProducts(); }, [selectedCategory, searchQuery, products]);

    const loadData = async (isRefreshing = false) => {
        if (!isRefreshing) setLoading(true);
        setHasError(false);
        try {
            const [productsData, categoriesData] = await Promise.all([
                productService.getProducts(),
                productService.getCategories(),
            ]);
            setProducts(productsData);
            setCategories(['All', ...categoriesData]);
        } catch (error) {
            setHasError(true);
            Alert.alert('Network Error', 'Failed to load products. Please check your connection.');
        } finally {
            if (!isRefreshing) setLoading(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData(true);
        setRefreshing(false);
    };

    const filterProducts = () => {
        let filtered = products;
        if (selectedCategory !== 'All') {
            filtered = filtered.filter((p) => p.ProdCategory === selectedCategory);
        }
        if (searchQuery) {
            filtered = productService.searchProducts(filtered, searchQuery);
        }
        setFilteredProducts(filtered);
    };

    const handleAddToCart = async (product) => {
        if (product.ProdAvailStock <= 0) {
            Alert.alert('Out of Stock', 'This product is currently unavailable');
            return;
        }
        try {
            await addToCart(product.ProdId, 1);
            Alert.alert('Added! 🛒', `${product.ProdName} added to cart`);
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to add to cart');
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Loading products…</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* ─── Search bar ─── */}
            <View style={styles.searchWrapper}>
                <View style={styles.searchBar}>
                    <Text style={styles.searchIcon}>🔍</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search products…"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholderTextColor={COLORS.textMuted}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Text style={styles.clearIcon}>✕</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* ─── Category Filter ─── */}
            <View style={styles.categoryWrapper}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoryScroll}
                >
                    {categories.map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[
                                styles.categoryPill,
                                selectedCategory === cat && styles.categoryPillActive,
                            ]}
                            onPress={() => setSelectedCategory(cat)}
                            activeOpacity={0.75}
                        >
                            <Text
                                style={[
                                    styles.categoryPillText,
                                    selectedCategory === cat && styles.categoryPillTextActive,
                                ]}
                            >
                                {cat}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* ─── Section header ─── */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Our Products</Text>
                <View style={styles.countChip}>
                    <Text style={styles.countText}>{filteredProducts.length}</Text>
                </View>
            </View>

            {/* ─── 2-column grid ─── */}
            <FlatList
                data={hasError ? [] : filteredProducts}
                keyExtractor={(item) => item.ProdId.toString()}
                numColumns={2}
                renderItem={({ item }) => (
                    <ProductCard
                        product={item}
                        onPress={() => navigation.navigate('ProductDetails', { product: item })}
                        onAddToCart={handleAddToCart}
                        numColumns={2}
                    />
                )}
                contentContainerStyle={styles.grid}
                columnWrapperStyle={styles.columnWrapper}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyEmoji}>{hasError ? '📡' : '🔍'}</Text>
                        <Text style={styles.emptyText}>{hasError ? 'Connection Offline' : 'No products found'}</Text>
                        <Text style={styles.emptySubtext}>
                            {hasError ? 'Pull down to refresh and try again' : 'Try a different search or category'}
                        </Text>
                    </View>
                }
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[COLORS.primary]}
                        tintColor={COLORS.primary}
                    />
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.background,
    },
    loadingText: {
        marginTop: SPACING.md,
        fontSize: FONT_SIZES.md,
        color: COLORS.textMuted,
    },

    // ─── Search ──────────────────────────────────
    searchWrapper: {
        backgroundColor: COLORS.white,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        ...SHADOWS.card,
        shadowOpacity: 0.05,
        elevation: 2,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        borderRadius: RADIUS.full,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    searchIcon: { fontSize: 16, marginRight: 8 },
    searchInput: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        color: COLORS.textMain,
    },
    clearIcon: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textMuted,
        paddingLeft: 4,
    },

    // ─── Categories ──────────────────────────────
    categoryWrapper: {
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderLight,
    },
    categoryScroll: {
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        gap: SPACING.sm,
    },
    categoryPill: {
        paddingHorizontal: SPACING.md,
        paddingVertical: 6,
        borderRadius: RADIUS.full,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginRight: SPACING.sm,
    },
    categoryPillActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    categoryPillText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    categoryPillTextActive: {
        color: COLORS.white,
    },

    // ─── Section header ──────────────────────────
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.md,
        paddingTop: SPACING.md,
        paddingBottom: SPACING.sm,
    },
    sectionTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: '800',
        color: COLORS.textMain,
        marginRight: SPACING.sm,
    },
    countChip: {
        backgroundColor: COLORS.primaryLight,
        borderRadius: RADIUS.full,
        paddingHorizontal: 8,
        paddingVertical: 2,
    },
    countText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.xs,
        fontWeight: '700',
    },

    // ─── Grid ────────────────────────────────────
    grid: {
        paddingHorizontal: SPACING.sm,
        paddingBottom: SPACING.lg,
    },
    columnWrapper: {
        justifyContent: 'space-between',
    },

    // ─── Empty ───────────────────────────────────
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: SPACING.xxl,
    },
    emptyEmoji: { fontSize: 48, marginBottom: SPACING.md },
    emptyText: {
        fontSize: FONT_SIZES.lg,
        fontWeight: '700',
        color: COLORS.textMain,
        marginBottom: SPACING.xs,
    },
    emptySubtext: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textMuted,
    },
});

export default ProductsScreen;
