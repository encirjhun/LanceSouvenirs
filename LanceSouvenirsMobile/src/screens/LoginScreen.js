import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    StatusBar,
    TouchableOpacity,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { COLORS, SPACING, FONT_SIZES, RADIUS, SHADOWS } from '../constants';

const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Missing Fields', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            await login(email, password);
        } catch (error) {
            Alert.alert(
                'Login Failed',
                error.response?.data?.message || 'Invalid credentials. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDark} />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* ─── Hero Section ─────────────────────────────── */}
                <View style={styles.hero}>
                    <View style={styles.logoCircle}>
                        <Text style={styles.logoEmoji}>🛍</Text>
                    </View>
                    <Text style={styles.brandName}>LANCE SOUVENIRS</Text>
                    <Text style={styles.tagline}>
                        Authentic Philippine Keepsakes
                    </Text>
                </View>

                {/* ─── Form Card ────────────────────────────────── */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Welcome Back</Text>
                    <Text style={styles.cardSubtitle}>
                        Sign in to your account
                    </Text>

                    <Input
                        label="Email Address"
                        leftIcon="✉️"
                        value={email}
                        onChangeText={setEmail}
                        placeholder="your.email@gmail.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <Input
                        label="Password"
                        leftIcon="🔒"
                        value={password}
                        onChangeText={setPassword}
                        placeholder="Enter your password"
                        secureTextEntry
                        autoCapitalize="none"
                    />

                    <Button
                        title="Sign In"
                        icon="→"
                        onPress={handleLogin}
                        loading={loading}
                        style={styles.loginButton}
                    />

                    <TouchableOpacity
                        style={styles.forgotPassword}
                        onPress={() => navigation.navigate('ForgotPassword')}
                    >
                        <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                    </TouchableOpacity>

                    <View style={styles.dividerRow}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>or</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    <Button
                        title="Create an Account"
                        onPress={() => navigation.navigate('Signup')}
                        variant="outline"
                    />
                </View>

                <Text style={styles.footerNote}>
                    Lance Souvenirs • Luzon • Visayas • Mindanao
                </Text>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.primary,
    },
    scrollContent: {
        flexGrow: 1,
    },

    // ─── Hero ──────────────────────────────────────
    hero: {
        alignItems: 'center',
        paddingTop: SPACING.xxl,
        paddingBottom: SPACING.xl,
        paddingHorizontal: SPACING.lg,
        backgroundColor: COLORS.primary,
    },
    logoCircle: {
        width: 80,
        height: 80,
        borderRadius: RADIUS.full,
        backgroundColor: 'rgba(255,255,255,0.18)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.md,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.35)',
    },
    logoEmoji: {
        fontSize: 36,
    },
    brandName: {
        fontSize: FONT_SIZES.xl,
        fontWeight: '800',
        color: COLORS.white,
        letterSpacing: 3,
        marginBottom: SPACING.xs,
    },
    tagline: {
        fontSize: FONT_SIZES.sm,
        color: 'rgba(255,255,255,0.70)',
        letterSpacing: 0.5,
    },

    // ─── Card ──────────────────────────────────────
    card: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: SPACING.lg,
        paddingTop: SPACING.xl,
        flex: 1,
        ...SHADOWS.elevated,
    },
    cardTitle: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: '800',
        color: COLORS.textMain,
        marginBottom: 4,
    },
    cardSubtitle: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textMuted,
        marginBottom: SPACING.lg,
    },
    loginButton: {
        marginTop: SPACING.sm,
        marginBottom: SPACING.xs,
    },
    forgotPassword: {
        alignItems: 'center',
        paddingVertical: SPACING.sm,
        marginBottom: SPACING.sm,
    },
    forgotPasswordText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.primary,
        fontWeight: '600',
    },
    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: COLORS.border,
    },
    dividerText: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.textMuted,
        marginHorizontal: SPACING.sm,
    },
    footerNote: {
        textAlign: 'center',
        fontSize: FONT_SIZES.xs,
        color: COLORS.textMuted,
        paddingVertical: SPACING.lg,
        backgroundColor: COLORS.white,
    },
});

export default LoginScreen;
