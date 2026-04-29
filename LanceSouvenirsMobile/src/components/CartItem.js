import React, { useState } from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { COLORS, SPACING, FONT_SIZES, RADIUS, SHADOWS } from '../constants';

const CartItem = ({ item, onRemove, onUpdateQty }) => {
    const [quantity, setQuantity] = useState(item.orderQty || 1);

    const handleIncrement = () => {
        if (quantity < item.ProdAvailStock) {
            const newQty = quantity + 1;
            setQuantity(newQty);
            onUpdateQty && onUpdateQty(item.ProdId, newQty);
        }
    };

    const handleDecrement = () => {
        if (quantity > 1) {
            const newQty = quantity - 1;
            setQuantity(newQty);
            onUpdateQty && onUpdateQty(item.ProdId, newQty);
        }
    };

    const subtotal = item.ProdPrice * quantity;

    return (
        <View style={styles.container}>
            {/* Thumbnail */}
            <View style={styles.imageContainer}>
                {item.ProdImage ? (
                    <Image
                        source={{ uri: item.ProdImage }}
                        style={styles.image}
                    />
                ) : (
                    <View style={styles.imagePlaceholder}>
                        <Text style={styles.placeholderEmoji}>🛍</Text>
                    </View>
                )}
            </View>

            {/* Details */}
            <View style={styles.details}>
                <Text style={styles.productName} numberOfLines={2}>
                    {item.ProdName}
                </Text>

                <Text style={styles.unitPrice}>
                    ₱{item.ProdPrice.toFixed(2)} each
                </Text>

                {/* Qty stepper */}
                <View style={styles.qtyRow}>
                    <TouchableOpacity
                        style={[
                            styles.qtyBtn,
                            quantity <= 1 && styles.qtyBtnDisabled,
                        ]}
                        onPress={handleDecrement}
                        disabled={quantity <= 1}
                    >
                        <Text style={styles.qtyBtnText}>−</Text>
                    </TouchableOpacity>

                    <Text style={styles.quantityText}>{quantity}</Text>

                    <TouchableOpacity
                        style={[
                            styles.qtyBtn,
                            quantity >= item.ProdAvailStock &&
                            styles.qtyBtnDisabled,
                        ]}
                        onPress={handleIncrement}
                        disabled={quantity >= item.ProdAvailStock}
                    >
                        <Text style={styles.qtyBtnText}>+</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.subtotal}>
                    Total: <Text style={styles.subtotalValue}>₱{subtotal.toFixed(2)}</Text>
                </Text>
            </View>

            {/* Remove button */}
            <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => onRemove(item.ProdId)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
                <Text style={styles.removeIcon}>🗑</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.lg,
        padding: SPACING.md,
        marginBottom: SPACING.sm,
        alignItems: 'flex-start',
        ...SHADOWS.card,
    },
    imageContainer: {
        width: 90,
        height: 90,
        borderRadius: RADIUS.md,
        overflow: 'hidden',
        marginRight: SPACING.md,
        backgroundColor: COLORS.borderLight,
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    imagePlaceholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderEmoji: {
        fontSize: 32,
    },
    details: {
        flex: 1,
    },
    productName: {
        fontSize: FONT_SIZES.md,
        fontWeight: '700',
        color: COLORS.textMain,
        marginBottom: 2,
        lineHeight: 20,
    },
    unitPrice: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.textMuted,
        marginBottom: SPACING.sm,
    },
    qtyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.xs,
    },
    qtyBtn: {
        width: 30,
        height: 30,
        borderRadius: RADIUS.full,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    qtyBtnDisabled: {
        backgroundColor: COLORS.border,
    },
    qtyBtnText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.lg,
        fontWeight: '700',
        lineHeight: 22,
    },
    quantityText: {
        marginHorizontal: SPACING.md,
        fontSize: FONT_SIZES.lg,
        fontWeight: '700',
        color: COLORS.textMain,
        minWidth: 24,
        textAlign: 'center',
    },
    subtotal: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textMuted,
    },
    subtotalValue: {
        color: COLORS.accent,
        fontWeight: '700',
    },
    removeBtn: {
        paddingLeft: SPACING.sm,
        paddingTop: 2,
    },
    removeIcon: {
        fontSize: 20,
    },
});

export default CartItem;
