import React, { useState, useContext } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { API_BASE_URL } from '../constants';

export default function ProductDetailsScreen({ route, navigation }) {
    const { product } = route.params;
    const { user } = useContext(AuthContext) || {};
    const [qty, setQty] = useState(1);
    const [loading, setLoading] = useState(false);

    const isOutOfStock = product.ProdAvailStock === 0;

    const updateQty = (change) => {
        const newQty = qty + change;
        if (newQty >= 1 && newQty <= product.ProdAvailStock) {
            setQty(newQty);
        }
    };

    const handleAddToCart = async () => {
        if (!user) {
            Alert.alert('Authentication Required', 'Please login to add items to your cart.');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/cart/add`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id || user.UserId, prodId: product.ProdId, qty })
            });

            if (response.ok) {
                Alert.alert('Success', `${product.ProdName} added to your cart!`);
                navigation.goBack();
            } else {
                const errorData = await response.json();
                Alert.alert('Error', errorData.message || 'Failed to add to cart.');
            }
        } catch (error) {
            Alert.alert('Error', 'Network connection failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <Image
                source={{ uri: product.ProdImage || 'https://placehold.co/400x300?text=No+Image' }}
                style={styles.image}
            />

            <View style={styles.detailsContainer}>
                <Text style={styles.category}>{product.ProdCategory || 'Souvenir'}</Text>
                <Text style={styles.title}>{product.ProdName}</Text>

                <View style={styles.priceRow}>
                    {product.DiscountPct > 0 ? (
                        <View style={styles.discountContainer}>
                            <Text style={styles.originalPrice}>₱{product.OriginalPrice?.toFixed(2)}</Text>
                            <Text style={styles.price}>₱{product.DiscountedPrice?.toFixed(2)}</Text>
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{product.UserTier}</Text>
                            </View>
                        </View>
                    ) : (
                        <Text style={styles.price}>₱{product.ProdPrice?.toFixed(2)}</Text>
                    )}
                </View>

                <Text style={[styles.stock, isOutOfStock ? styles.outOfStock : (product.ProdAvailStock <= 10 ? styles.lowStock : styles.inStock)]}>
                    {isOutOfStock ? 'Out of Stock' : `${product.ProdAvailStock} items available`}
                </Text>

                <Text style={styles.description}>
                    This beautifully handcrafted item makes for the perfect souvenir or gift. Take a piece of the Philippines home with you.
                </Text>

                <View style={styles.controls}>
                    <View style={styles.qtyContainer}>
                        <TouchableOpacity onPress={() => updateQty(-1)} disabled={isOutOfStock} style={styles.qtyButton}>
                            <Text style={styles.qtyButtonText}>-</Text>
                        </TouchableOpacity>
                        <Text style={styles.qtyText}>{qty}</Text>
                        <TouchableOpacity onPress={() => updateQty(1)} disabled={isOutOfStock} style={styles.qtyButton}>
                            <Text style={styles.qtyButtonText}>+</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={[styles.addButton, isOutOfStock && styles.disabledButton]}
                        onPress={handleAddToCart}
                        disabled={isOutOfStock || loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.addButtonText}>
                                {isOutOfStock ? 'Unavailable' : 'Add to Basket'}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa' },
    image: { width: '100%', height: 300, resizeMode: 'cover', backgroundColor: '#eee' },
    detailsContainer: { padding: 20, backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, marginTop: -20 },
    category: { color: '#636e72', fontSize: 14, fontWeight: '600', textTransform: 'uppercase', marginBottom: 5 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#0a3d62', marginBottom: 10 },
    priceRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
    price: { fontSize: 22, fontWeight: 'bold', color: '#d35400' },
    discountContainer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    originalPrice: { fontSize: 16, color: '#95a5a6', textDecorationLine: 'line-through' },
    badge: { backgroundColor: '#f1c40f', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
    stock: { fontSize: 14, fontWeight: '600', marginBottom: 20 },
    inStock: { color: '#27ae60' },
    lowStock: { color: '#f39c12' },
    outOfStock: { color: '#c0392b' },
    description: { fontSize: 15, color: '#2d3436', lineHeight: 22, marginBottom: 30 },
    controls: { flexDirection: 'row', alignItems: 'center', gap: 15 },
    qtyContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f2f6', borderRadius: 8, padding: 5 },
    qtyButton: { width: 35, height: 35, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff', borderRadius: 6 },
    qtyButtonText: { fontSize: 18, fontWeight: 'bold', color: '#0a3d62' },
    qtyText: { fontSize: 16, fontWeight: 'bold', width: 30, textAlign: 'center' },
    addButton: { flex: 1, backgroundColor: '#0a3d62', padding: 15, borderRadius: 8, alignItems: 'center' },
    disabledButton: { backgroundColor: '#bdc3c7' },
    addButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});