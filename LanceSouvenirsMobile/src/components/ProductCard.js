import React from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { COLORS, SPACING, FONT_SIZES, RADIUS, SHADOWS } from '../constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - SPACING.md * 3) / 2; // 2-column grid

const ProductCard = ({ product, onPress, onAddToCart, numColumns = 2 }) => {
    const isOutOfStock = product.ProdAvailStock <= 0;
    const isLowStock =
        product.ProdAvailStock > 0 && product.ProdAvailStock < 10;

    const displayPrice = product.DiscountedPrice || product.ProdPrice;
    const hasDiscount = product.DiscountPct > 0;

    const cardStyle =
        numColumns === 1
            ? styles.cardWide
            : [styles.card, { width: CARD_WIDTH }];

    const imageHeight = numColumns === 1 ? 220 : 150;

    return (
        <TouchableOpacity
            style={cardStyle}
            onPress={onPress}
            disabled={isOutOfStock}
            activeOpacity={0.88}
        >
            {/* ── Image Area ── */}
            <View style={[styles.imageContainer, { height: imageHeight }]}>
                {product.ProdImage ? (
                    <Image
                        source={{ uri: product.ProdImage }}
                        style={styles.image}
                    />
                ) : (
                    <View style={styles.imagePlaceholder}>
                        <Text style={styles.placeholderEmoji}>🛍</Text>
                        <Text style={styles.placeholderText}>No Image</Text>
                    </View>
                )}

                {/* Out-of-stock overlay */}
                {isOutOfStock && (
                    <View style={styles.soldOutOverlay}>
                        <Text style={styles.soldOutText}>SOLD OUT</Text>
                    </View>
                )}

                {/* Category pill */}
                {product.ProdCategory && (
                    <View style={styles.categoryChip}>
                        <Text style={styles.categoryChipText}>
                            {product.ProdCategory}
                        </Text>
                    </View>
                )}

                {/* Discount badge */}
                {hasDiscount && (
                    <View style={styles.discountChip}>
                        <Text style={styles.discountChipText}>
                            {(product.DiscountPct * 100).toFixed(0)}% OFF
                        </Text>
                    </View>
                )}
            </View>

            {/* ── Details ── */}
            <View style={styles.details}>
                <Text style={styles.productName} numberOfLines={2}>
                    {product.ProdName}
                </Text>

                {numColumns === 1 && product.ProdDesc && (
                    <Text style={styles.description} numberOfLines={2}>
                        {product.ProdDesc}
                    </Text>
                )}

                <View style={styles.footer}>
                    <View>
                        {hasDiscount && (
                            <Text style={styles.originalPrice}>
                                ₱{product.ProdPrice.toFixed(2)}
                            </Text>
                        )}
                        <Text style={styles.price}>
                            ₱{displayPrice.toFixed(2)}
                        </Text>
                        {isLowStock && !isOutOfStock && (
                            <Text style={styles.stockWarning}>
                                🔥 Only {product.ProdAvailStock} left
                            </Text>
                        )}
                    </View>

                    {!isOutOfStock && onAddToCart && (
                        <TouchableOpacity
                            style={styles.addButton}
                            onPress={(e) => {
                                e.stopPropagation?.();
                                onAddToCart(product);
                            }}
                            activeOpacity={0.75}
                        >
                            <Text style={styles.addButtonText}>+ Add</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    // ─── Card shells ──────────────────────────────
    card: {
        backgroundColor: COLORS.cardBg,
        borderRadius: RADIUS.lg,
        marginBottom: SPACING.md,
        marginHorizontal: SPACING.sm / 2,
        overflow: 'hidden',
        ...SHADOWS.card,
    },
    cardWide: {
        backgroundColor: COLORS.cardBg,
        borderRadius: RADIUS.lg,
        marginBottom: SPACING.md,
        overflow: 'hidden',
        ...SHADOWS.card,
    },

    // ─── Image ────────────────────────────────────
    imageContainer: {
        width: '100%',
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    imagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: COLORS.borderLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderEmoji: {
        fontSize: 32,
        marginBottom: 4,
    },
    placeholderText: {
        color: COLORS.textMuted,
        fontSize: FONT_SIZES.xs,
    },

    // ─── Overlays / chips ─────────────────────────
    soldOutOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    soldOutText: {
        color: COLORS.white,
        fontWeight: '800',
        fontSize: FONT_SIZES.md,
        letterSpacing: 1.5,
    },
    categoryChip: {
        position: 'absolute',
        top: SPACING.sm,
        left: SPACING.sm,
        backgroundColor: 'rgba(10,61,98,0.80)',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: RADIUS.full,
    },
    categoryChipText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.xs,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    discountChip: {
        position: 'absolute',
        top: SPACING.sm,
        right: SPACING.sm,
        backgroundColor: COLORS.accent,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: RADIUS.full,
    },
    discountChipText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.xs,
        fontWeight: '700',
    },

    // ─── Details ──────────────────────────────────
    details: {
        padding: SPACING.sm,
    },
    productName: {
        fontSize: FONT_SIZES.sm,
        fontWeight: '700',
        color: COLORS.textMain,
        marginBottom: 4,
        lineHeight: 19,
    },
    description: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.textMuted,
        marginBottom: SPACING.sm,
        lineHeight: 18,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: 4,
    },
    originalPrice: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.textMuted,
        textDecorationLine: 'line-through',
    },
    price: {
        fontSize: FONT_SIZES.md,
        fontWeight: '800',
        color: COLORS.accent,
    },
    stockWarning: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.warning,
        fontWeight: '600',
        marginTop: 2,
    },
    addButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: RADIUS.full,
    },
    addButtonText: {
        color: COLORS.white,
        fontWeight: '700',
        fontSize: FONT_SIZES.xs,
    },
});

export default ProductCard;
