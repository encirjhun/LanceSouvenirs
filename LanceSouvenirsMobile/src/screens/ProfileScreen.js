import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Alert,
    StatusBar,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import { COLORS, SPACING, FONT_SIZES, RADIUS, SHADOWS, TIERS } from '../constants';

const ProfileScreen = () => {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: async () => { await logout(); },
            },
        ]);
    };

    const userTier = user?.tier || 'Regular';
    const tierInfo = TIERS[userTier];

    const initials = user?.firstName
        ? `${user.firstName.charAt(0)}${user.lastName?.charAt(0) || ''}`.toUpperCase()
        : user?.email?.charAt(0).toUpperCase() || '?';

    const displayName = user?.firstName
        ? `${user.firstName} ${user.lastName || ''}`.trim()
        : 'User';

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDark} />

            {/* ─── Hero Header ─────────────────────────────── */}
            <View style={styles.hero}>
                <View style={styles.avatarRing}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{initials}</Text>
                    </View>
                </View>
                <Text style={styles.userName}>{displayName}</Text>
                <Text style={styles.userEmail}>{user?.email}</Text>

                {/* Tier badge in hero */}
                <View style={[styles.tierHeroBadge, { backgroundColor: tierInfo.color }]}>
                    <Text style={styles.tierHeroBadgeText}>
                        {tierInfo.icon}  {userTier} Membership
                    </Text>
                </View>
            </View>

            {/* ─── Tier Card ───────────────────────────────── */}
            <View style={[styles.card, styles.tierCard, { borderTopColor: tierInfo.color }]}>
                <View style={styles.tierCardHeader}>
                    <Text style={styles.cardSectionTitle}>🎖 Membership Benefits</Text>
                    {tierInfo.discount > 0 && (
                        <View style={[styles.discountPill, { backgroundColor: tierInfo.color }]}>
                            <Text style={styles.discountPillText}>
                                {(tierInfo.discount * 100).toFixed(0)}% OFF
                            </Text>
                        </View>
                    )}
                </View>
                <Text style={styles.tierDescription}>
                    {userTier === 'Regular'
                        ? '🛒 Make purchases to unlock Silver, Gold, and VIP tiers with exclusive discounts!'
                        : `🎉 You enjoy a ${(tierInfo.discount * 100).toFixed(0)}% discount on all purchases. Thank you for being a valued member!`}
                </Text>
            </View>

            {/* ─── Account Info ────────────────────────────── */}
            <View style={styles.card}>
                <Text style={styles.cardSectionTitle}>👤 Account Information</Text>

                {[
                    { icon: '🆔', label: 'User ID', value: user?.id },
                    { icon: '✉️', label: 'Email', value: user?.email },
                    { icon: '📅', label: 'Member Since', value: '2024' },
                ].map((row, i) => (
                    <View
                        key={i}
                        style={[
                            styles.infoRow,
                            i === 2 && { borderBottomWidth: 0 },
                        ]}
                    >
                        <Text style={styles.infoIcon}>{row.icon}</Text>
                        <Text style={styles.infoLabel}>{row.label}</Text>
                        <Text style={styles.infoValue} numberOfLines={1}>
                            {row.value}
                        </Text>
                    </View>
                ))}
            </View>

            {/* ─── About ───────────────────────────────────── */}
            <View style={styles.card}>
                <Text style={styles.cardSectionTitle}>ℹ️ About</Text>
                <Text style={styles.appName}>Lance Souvenirs Mobile</Text>
                <Text style={styles.appVersion}>Version 1.0.0</Text>
                <Text style={styles.appDescription}>
                    Authentic Philippine keepsakes from Luzon, Visayas, and Mindanao
                </Text>
            </View>

            {/* ─── Logout ──────────────────────────────────── */}
            <Button
                title="Logout"
                icon="🚪"
                onPress={handleLogout}
                variant="danger"
                style={styles.logoutButton}
            />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        paddingBottom: SPACING.xl,
    },

    // ─── Hero ──────────────────────────────────────
    hero: {
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        paddingTop: SPACING.xl,
        paddingBottom: SPACING.xxl,
        paddingHorizontal: SPACING.lg,
    },
    avatarRing: {
        width: 112,
        height: 112,
        borderRadius: RADIUS.full,
        borderWidth: 3,
        borderColor: 'rgba(255,255,255,0.35)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: RADIUS.full,
        backgroundColor: COLORS.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: 'rgba(255,255,255,0.50)',
    },
    avatarText: {
        fontSize: FONT_SIZES.xxl,
        color: COLORS.white,
        fontWeight: '800',
    },
    userName: {
        fontSize: FONT_SIZES.xl,
        fontWeight: '800',
        color: COLORS.white,
        marginBottom: 2,
    },
    userEmail: {
        fontSize: FONT_SIZES.sm,
        color: 'rgba(255,255,255,0.70)',
        marginBottom: SPACING.md,
    },
    tierHeroBadge: {
        borderRadius: RADIUS.full,
        paddingHorizontal: SPACING.md,
        paddingVertical: 5,
    },
    tierHeroBadgeText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.sm,
        fontWeight: '700',
    },

    // ─── Cards ─────────────────────────────────────
    card: {
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.lg,
        padding: SPACING.md,
        marginHorizontal: SPACING.md,
        marginTop: -SPACING.xl,     // overlap the hero for the first card
        marginBottom: SPACING.md,
        ...SHADOWS.card,
    },
    tierCard: {
        borderTopWidth: 4,
        marginTop: -(SPACING.xl - SPACING.md),
    },
    cardSectionTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: '800',
        color: COLORS.textMain,
        marginBottom: SPACING.md,
    },

    // ─── Tier card extras ──────────────────────────
    tierCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    discountPill: {
        borderRadius: RADIUS.full,
        paddingHorizontal: SPACING.sm,
        paddingVertical: 3,
    },
    discountPillText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.xs,
        fontWeight: '800',
    },
    tierDescription: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
        lineHeight: 20,
    },

    // ─── Info rows ─────────────────────────────────
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.sm,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderLight,
    },
    infoIcon: {
        fontSize: 16,
        marginRight: SPACING.sm,
    },
    infoLabel: {
        flex: 1,
        fontSize: FONT_SIZES.sm,
        color: COLORS.textMuted,
    },
    infoValue: {
        fontSize: FONT_SIZES.sm,
        fontWeight: '700',
        color: COLORS.textMain,
        maxWidth: '55%',
        textAlign: 'right',
    },

    // ─── About ─────────────────────────────────────
    appName: {
        fontSize: FONT_SIZES.md,
        fontWeight: '700',
        color: COLORS.primary,
        marginBottom: 2,
    },
    appVersion: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.textMuted,
        marginBottom: SPACING.sm,
    },
    appDescription: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
        lineHeight: 20,
    },

    // ─── Logout ────────────────────────────────────
    logoutButton: {
        marginHorizontal: SPACING.md,
        marginTop: SPACING.sm,
    },
});

export default ProfileScreen;
