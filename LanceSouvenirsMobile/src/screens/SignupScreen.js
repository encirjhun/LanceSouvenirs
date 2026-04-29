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
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { COLORS, SPACING, FONT_SIZES, RADIUS, SHADOWS } from '../constants';

const TOTAL_STEPS = 2;

const SignupScreen = ({ navigation }) => {
    const [step, setStep] = useState(1);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [loading, setLoading] = useState(false);
    const { signup, verifySignup } = useAuth();

    const handleSignup = async () => {
        if (!firstName || !lastName || !email || !password || !confirmPassword) {
            Alert.alert('Missing Fields', 'Please fill in all fields');
            return;
        }
        if (!email.endsWith('@gmail.com')) {
            Alert.alert('Invalid Email', 'Please use a valid Gmail address');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Password Mismatch', 'Passwords do not match');
            return;
        }
        if (password.length < 6) {
            Alert.alert('Weak Password', 'Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            await signup(firstName, lastName, email, password);
            Alert.alert('📧 Code Sent', 'Verification code sent to your email');
            setStep(2);
        } catch (error) {
            Alert.alert(
                'Signup Failed',
                error.response?.data?.message || 'An error occurred. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async () => {
        if (!verificationCode || verificationCode.length !== 6) {
            Alert.alert('Invalid Code', 'Please enter the 6-digit verification code');
            return;
        }

        setLoading(true);
        try {
            await verifySignup(email, verificationCode);
            Alert.alert('🎉 Success', 'Account created! Please log in.', [
                { text: 'Login', onPress: () => navigation.navigate('Login') },
            ]);
        } catch (error) {
            Alert.alert(
                'Verification Failed',
                error.response?.data?.message || 'Invalid or expired code'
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
                    <Text style={styles.tagline}>Create your account</Text>
                </View>

                {/* ─── Form Card ────────────────────────────────── */}
                <View style={styles.card}>
                    {/* Step indicator */}
                    <View style={styles.stepRow}>
                        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                            <View key={i} style={styles.stepItem}>
                                <View
                                    style={[
                                        styles.stepCircle,
                                        i + 1 === step && styles.stepCircleActive,
                                        i + 1 < step && styles.stepCircleDone,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.stepNumber,
                                            (i + 1 === step || i + 1 < step) &&
                                            styles.stepNumberActive,
                                        ]}
                                    >
                                        {i + 1 < step ? '✓' : i + 1}
                                    </Text>
                                </View>
                                {i < TOTAL_STEPS - 1 && (
                                    <View
                                        style={[
                                            styles.stepConnector,
                                            i + 1 < step &&
                                            styles.stepConnectorDone,
                                        ]}
                                    />
                                )}
                            </View>
                        ))}
                    </View>

                    {step === 1 ? (
                        <>
                            <Text style={styles.cardTitle}>Personal Info</Text>
                            <Text style={styles.cardSubtitle}>
                                Step 1 of 2 — Fill in your details
                            </Text>

                            <View style={styles.nameRow}>
                                <Input
                                    label="First Name"
                                    value={firstName}
                                    onChangeText={setFirstName}
                                    placeholder="Juan"
                                    style={styles.halfInput}
                                />
                                <View style={styles.nameGap} />
                                <Input
                                    label="Last Name"
                                    value={lastName}
                                    onChangeText={setLastName}
                                    placeholder="Dela Cruz"
                                    style={styles.halfInput}
                                />
                            </View>

                            <Input
                                label="Email (Gmail only)"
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
                                placeholder="Min. 6 characters"
                                secureTextEntry
                                autoCapitalize="none"
                            />

                            <Input
                                label="Confirm Password"
                                leftIcon="🔒"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                placeholder="Re-enter password"
                                secureTextEntry
                                autoCapitalize="none"
                            />

                            <Button
                                title="Continue"
                                icon="→"
                                onPress={handleSignup}
                                loading={loading}
                                style={styles.primaryAction}
                            />
                            <Button
                                title="Already have an account? Login"
                                onPress={() => navigation.navigate('Login')}
                                variant="ghost"
                            />
                        </>
                    ) : (
                        <>
                            <Text style={styles.cardTitle}>Verify Email</Text>
                            <Text style={styles.cardSubtitle}>
                                Step 2 of 2 — Enter your code
                            </Text>

                            <View style={styles.emailBox}>
                                <Text style={styles.emailBoxLabel}>
                                    Code sent to:
                                </Text>
                                <Text style={styles.emailBoxValue}>{email}</Text>
                            </View>

                            <Input
                                label="6-Digit Verification Code"
                                leftIcon="🔑"
                                value={verificationCode}
                                onChangeText={setVerificationCode}
                                placeholder="000000"
                                keyboardType="number-pad"
                                maxLength={6}
                            />

                            <Button
                                title="Verify & Create Account"
                                icon="✓"
                                onPress={handleVerify}
                                loading={loading}
                                style={styles.primaryAction}
                            />
                            <Button
                                title="← Back to Signup"
                                onPress={() => setStep(1)}
                                variant="ghost"
                            />
                        </>
                    )}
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
        paddingTop: SPACING.xl,
        paddingBottom: SPACING.lg,
        paddingHorizontal: SPACING.lg,
        backgroundColor: COLORS.primary,
    },
    logoCircle: {
        width: 64,
        height: 64,
        borderRadius: RADIUS.full,
        backgroundColor: 'rgba(255,255,255,0.18)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.sm,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.35)',
    },
    logoEmoji: { fontSize: 28 },
    brandName: {
        fontSize: FONT_SIZES.lg,
        fontWeight: '800',
        color: COLORS.white,
        letterSpacing: 3,
        marginBottom: 2,
    },
    tagline: {
        fontSize: FONT_SIZES.sm,
        color: 'rgba(255,255,255,0.70)',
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

    // ─── Step indicator ────────────────────────────
    stepRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.lg,
    },
    stepItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    stepCircle: {
        width: 32,
        height: 32,
        borderRadius: RADIUS.full,
        backgroundColor: COLORS.borderLight,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.border,
    },
    stepCircleActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    stepCircleDone: {
        backgroundColor: COLORS.success,
        borderColor: COLORS.success,
    },
    stepNumber: {
        fontSize: FONT_SIZES.sm,
        fontWeight: '700',
        color: COLORS.textMuted,
    },
    stepNumberActive: {
        color: COLORS.white,
    },
    stepConnector: {
        width: 48,
        height: 2,
        backgroundColor: COLORS.border,
        marginHorizontal: 4,
    },
    stepConnectorDone: {
        backgroundColor: COLORS.success,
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
    nameRow: {
        flexDirection: 'row',
    },
    halfInput: {
        flex: 1,
    },
    nameGap: {
        width: SPACING.sm,
    },
    primaryAction: {
        marginTop: SPACING.sm,
        marginBottom: SPACING.md,
    },
    emailBox: {
        backgroundColor: COLORS.borderLight,
        borderRadius: RADIUS.md,
        padding: SPACING.md,
        marginBottom: SPACING.lg,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.primary,
        alignItems: 'center',
    },
    emailBoxLabel: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.textMuted,
        marginBottom: 2,
    },
    emailBoxValue: {
        fontSize: FONT_SIZES.md,
        fontWeight: '700',
        color: COLORS.primary,
    },
    footerNote: {
        textAlign: 'center',
        fontSize: FONT_SIZES.xs,
        color: COLORS.textMuted,
        paddingVertical: SPACING.lg,
        backgroundColor: COLORS.white,
    },
});

export default SignupScreen;
