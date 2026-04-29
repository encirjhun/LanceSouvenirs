import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CartItem from '../components/CartItem';
import Button from '../components/Button';
import { COLORS, SPACING, FONT_SIZES, RADIUS, SHADOWS, TIERS } from '../constants';

const CartScreen = ({ navigation }) => {
    const { cartItems, isLoading, removeFromCart, getCartTotal, loadCart } = useCart();
    const { user } = useAuth();

    const cartTotal = getCartTotal();
    const userTier = user?.tier || 'Regular';
    const tierInfo = TIERS[userTier];

    const handleRemoveItem = async (prodId) => {
        Alert.alert('Remove Item', 'Remove this item from cart?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Remove',
                style: 'destructive',
                onPress: async () => {
                    try { await removeFromCart(prodId); }
                    catch { Alert.alert('Error', 'Failed to remove item'); }
                },
            },
        ]);
    };

    const handleProceedToCheckout = () => {
        if (cartItems.length === 0) {
            Alert.alert('Empty Cart', 'Your cart is empty');
            return;
        }
        navigation.navigate('Checkout');
    };

    if (isLoading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Loading cart…</Text>
            </View>
        );
    }

    if (cartItems.length === 0) {
        return (
            <View style={styles.center}>
                <Text style={styles.emptyEmoji}>🛒</Text>
                <Text style={styles.emptyTitle}>Your cart is empty</Text>
                <Text style={styles.emptySubtext}>
                    Add some products to get started
                </Text>
                <Button
                    title="Browse Products"
                    icon="→"
                    onPress={() => navigation.navigate('Products')}
                    style={styles.browseButton}
                />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Tier discount banner */}
            {userTier !== 'Regular' && (
                <View style={[styles.tierBanner, { backgroundColor: tierInfo.color }]}>
                    <Text style={styles.tierBannerIcon}>{tierInfo.icon}</Text>
                    <Text style={styles.tierBannerText}>
                        {userTier} Member — {(tierInfo.discount * 100).toFixed(0)}% discount applied!
                    </Text>
                </View>
            )}

            {/* Cart items */}
            <FlatList
                data={cartItems}
                keyExtractor={(item) => item.ProdId.toString()}
                renderItem={({ item }) => (
                    <CartItem item={item} onRemove={handleRemoveItem} />
                )}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />

            {/* Summary card */}
            <View style={styles.summaryCard}>
                {/* Subtotal row */}
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Subtotal</Text>
                    <Text style={styles.summaryValue}>
                        ₱{cartTotal.subtotal.toFixed(2)}
                    </Text>
                </View>

                {cartTotal.discount > 0 && (
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>
                            Discount ({cartTotal.discountPercent}%)
                        </Text>
                        <Text style={styles.discountValue}>
                            −₱{cartTotal.discount.toFixed(2)}
                        </Text>
                    </View>
                )}

                {/* Dashed divider */}
                <View style={styles.dashedDivider} />

                <View style={styles.summaryRow}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>
                        ₱{cartTotal.total.toFixed(2)}
                    </Text>
                </View>

                <Button
                    title="Proceed to Checkout"
                    icon="🛒"
                    onPress={handleProceedToCheckout}
                    style={styles.checkoutButton}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        padding: SPACING.lg,
    },
    loadingText: {
        marginTop: SPACING.md,
        fontSize: FONT_SIZES.md,
        color: COLORS.textMuted,
    },

    // ─── Empty state ──────────────────────────────
    emptyEmoji: { fontSize: 64, marginBottom: SPACING.md },
    emptyTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: '800',
        color: COLORS.textMain,
        marginBottom: SPACING.xs,
    },
    emptySubtext: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textMuted,
        marginBottom: SPACING.lg,
        textAlign: 'center',
    },
    browseButton: { minWidth: 200 },

    // ─── Tier banner ──────────────────────────────
    tierBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
    },
    tierBannerIcon: { fontSize: 16, marginRight: 6 },
    tierBannerText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.sm,
        fontWeight: '700',
    },

    // ─── List ─────────────────────────────────────
    listContent: {
        padding: SPACING.md,
        paddingBottom: SPACING.sm,
    },

    // ─── Summary card ─────────────────────────────
    summaryCard: {
        backgroundColor: COLORS.white,
        padding: SPACING.lg,
        borderTopLeftRadius: RADIUS.xl,
        borderTopRightRadius: RADIUS.xl,
        ...SHADOWS.elevated,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    summaryLabel: {
        fontSize: FONT_SIZES.md,
        color: COLORS.textSecondary,
    },
    summaryValue: {
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
        color: COLORS.textMain,
    },
    discountValue: {
        fontSize: FONT_SIZES.md,
        fontWeight: '700',
        color: COLORS.success,
    },
    dashedDivider: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderStyle: 'dashed',
        marginVertical: SPACING.sm,
    },
    totalLabel: {
        fontSize: FONT_SIZES.lg,
        fontWeight: '800',
        color: COLORS.textMain,
    },
    totalValue: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: '800',
        color: COLORS.accent,
    },
    checkoutButton: {
        marginTop: SPACING.md,
    },
});

export default CartScreen;
