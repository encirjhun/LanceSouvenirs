import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, RADIUS, SHADOWS } from '../constants';
import { orderService } from '../services/orders';

const STATUS_ICONS = {
    Pending: '🕐',
    Processing: '⚙️',
    Shipped: '🚚',
    Delivered: '✅',
    Cancelled: '❌',
};

const OrderCard = ({ order }) => {
    const items = JSON.parse(order.OrderDetailsJSON || '[]');
    const statusColor = orderService.getStatusColor(order.OrderStatus);
    const formattedDate = orderService.formatOrderDate(order.OrderDate);
    const icon = STATUS_ICONS[order.OrderStatus] || '📦';

    return (
        <View style={styles.card}>
            {/* Status banner */}
            <View style={[styles.statusBanner, { backgroundColor: statusColor }]}>
                <Text style={styles.statusIcon}>{icon}</Text>
                <Text style={styles.statusText}>{order.OrderStatus}</Text>
            </View>

            <View style={styles.body}>
                {/* Header row */}
                <View style={styles.headerRow}>
                    <Text style={styles.orderId}>Order #{order.OrderId}</Text>
                    <Text style={styles.date}>{formattedDate}</Text>
                </View>

                {/* Items */}
                <View style={styles.itemsList}>
                    {items.map((item, index) => (
                        <View key={index} style={styles.itemRow}>
                            <Text style={styles.itemDot}>•</Text>
                            <Text style={styles.itemName} numberOfLines={1}>
                                {item.ProdName}
                            </Text>
                            <View style={styles.qtyChip}>
                                <Text style={styles.qtyText}>
                                    ×{item.orderQty || item.qty}
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>

                {/* Total */}
                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total Amount</Text>
                    <Text style={styles.totalAmount}>
                        ₱{order.TotalAmount.toFixed(2)}
                    </Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.lg,
        marginBottom: SPACING.md,
        overflow: 'hidden',
        ...SHADOWS.card,
    },
    statusBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
    },
    statusIcon: {
        fontSize: 16,
        marginRight: 6,
    },
    statusText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.sm,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    body: {
        padding: SPACING.md,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    orderId: {
        fontSize: FONT_SIZES.lg,
        fontWeight: '800',
        color: COLORS.textMain,
    },
    date: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.textMuted,
    },
    itemsList: {
        borderTopWidth: 1,
        borderTopColor: COLORS.borderLight,
        paddingTop: SPACING.sm,
        marginBottom: SPACING.md,
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    itemDot: {
        color: COLORS.primary,
        fontSize: FONT_SIZES.sm,
        marginRight: 6,
        fontWeight: '700',
    },
    itemName: {
        flex: 1,
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
    },
    qtyChip: {
        backgroundColor: COLORS.borderLight,
        borderRadius: RADIUS.full,
        paddingHorizontal: 8,
        paddingVertical: 2,
        marginLeft: SPACING.sm,
    },
    qtyText: {
        fontSize: FONT_SIZES.xs,
        fontWeight: '700',
        color: COLORS.textMuted,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: COLORS.borderLight,
        paddingTop: SPACING.sm,
    },
    totalLabel: {
        fontSize: FONT_SIZES.sm,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    totalAmount: {
        fontSize: FONT_SIZES.xl,
        fontWeight: '800',
        color: COLORS.accent,
    },
});

export default OrderCard;
