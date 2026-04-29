import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Alert,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity
} from 'react-native';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { API_BASE_URL, COLORS, SPACING, FONT_SIZES, RADIUS, SHADOWS } from '../constants';

const PAYMENT_METHODS = ['Cash on Delivery', 'GCash', 'Credit / Debit Card'];

export default function CheckoutScreen({ navigation }) {
    const { cartItems, getCartTotal, loadCart } = useCart();
    const { user } = useAuth();

    const [address, setAddress] = useState('');
    const [contact, setContact] = useState('');
    const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
    const [loading, setLoading] = useState(false);

    const cartTotal = getCartTotal();

    const handlePlaceOrder = async () => {
        if (!address || !contact) {
            Alert.alert('Missing Details', 'Please provide a shipping address and contact number.');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/checkout`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id || user.UserId,
                    items: cartItems,
                    shippingAddress: address,
                    contactNumber: contact,
                    paymentMethod: paymentMethod
                })
            });

            if (response.ok) {
                Alert.alert('🎉 Order Placed!', 'Your order was successfully placed and is now pending.', [
                    {
                        text: 'View Orders',
                        onPress: () => {
                            loadCart();
                            // Navigate back up to Home/Orders 
                            navigation.popToTop();
                            navigation.navigate('Orders');
                        }
                    }
                ]);
            } else {
                const errorData = await response.json();
                Alert.alert('Checkout Failed', errorData.message || 'Failed to place order.');
            }
        } catch (error) {
            Alert.alert('Error', 'Network connection failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Shipping Details</Text>

                    <Input
                        label="Full Delivery Address"
                        placeholder="House No., Street, City, Province"
                        value={address}
                        onChangeText={setAddress}
                        leftIcon="📍"
                    />

                    <Input
                        label="Contact Number"
                        placeholder="09XX XXX XXXX"
                        value={contact}
                        onChangeText={setContact}
                        keyboardType="phone-pad"
                        leftIcon="📞"
                    />
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Payment Method</Text>
                    <View style={styles.paymentContainer}>
                        {PAYMENT_METHODS.map((method) => (
                            <TouchableOpacity
                                key={method}
                                style={[
                                    styles.paymentOption,
                                    paymentMethod === method && styles.paymentOptionActive
                                ]}
                                onPress={() => setPaymentMethod(method)}
                            >
                                <View style={[styles.radio, paymentMethod === method && styles.radioActive]} />
                                <Text style={[
                                    styles.paymentText,
                                    paymentMethod === method && styles.paymentTextActive
                                ]}>{method}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.summaryCard}>
                    <Text style={styles.cardTitle}>Order Summary</Text>

                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Subtotal ({cartItems.length} items)</Text>
                        <Text style={styles.summaryValue}>₱{cartTotal.subtotal.toFixed(2)}</Text>
                    </View>

                    {cartTotal.discount > 0 && (
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Discount ({cartTotal.discountPercent}%)</Text>
                            <Text style={styles.discountValue}>-₱{cartTotal.discount.toFixed(2)}</Text>
                        </View>
                    )}

                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Shipping Fee</Text>
                        <Text style={styles.summaryValue}>Calculated via SMS</Text>
                    </View>

                    <View style={styles.dashedDivider} />

                    <View style={styles.summaryRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>₱{cartTotal.total.toFixed(2)}</Text>
                    </View>

                    <Button
                        title={`Place Order (₱${cartTotal.total.toFixed(2)})`}
                        icon="✓"
                        onPress={handlePlaceOrder}
                        loading={loading}
                        style={styles.checkoutButton}
                    />
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    scrollContent: { padding: SPACING.md, paddingBottom: SPACING.xxl },

    card: { backgroundColor: COLORS.white, padding: SPACING.lg, borderRadius: RADIUS.lg, marginBottom: SPACING.md, ...SHADOWS.card },
    summaryCard: { backgroundColor: COLORS.white, padding: SPACING.lg, borderRadius: RADIUS.lg, ...SHADOWS.elevated },

    cardTitle: { fontSize: FONT_SIZES.lg, fontWeight: '800', color: COLORS.textMain, marginBottom: SPACING.md },

    paymentContainer: { gap: SPACING.sm },
    paymentOption: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.borderLight, backgroundColor: COLORS.background },
    paymentOptionActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight + '20' }, // Adding transparency 
    radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: COLORS.textMuted, marginRight: SPACING.sm },
    radioActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
    paymentText: { fontSize: FONT_SIZES.md, color: COLORS.textSecondary, fontWeight: '600' },
    paymentTextActive: { color: COLORS.primary, fontWeight: '700' },

    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
    summaryLabel: { fontSize: FONT_SIZES.md, color: COLORS.textSecondary },
    summaryValue: { fontSize: FONT_SIZES.md, fontWeight: '600', color: COLORS.textMain },
    discountValue: { fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.success },

    dashedDivider: { borderWidth: 1, borderColor: COLORS.border, borderStyle: 'dashed', marginVertical: SPACING.sm },

    totalLabel: { fontSize: FONT_SIZES.lg, fontWeight: '800', color: COLORS.textMain },
    totalValue: { fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.accent },
    checkoutButton: { marginTop: SPACING.lg }
});