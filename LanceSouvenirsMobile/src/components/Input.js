import React, { useState } from 'react';
import { TextInput, Text, View, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, RADIUS, SHADOWS } from '../constants';

const Input = ({
    label,
    value,
    onChangeText,
    placeholder,
    secureTextEntry = false,
    error,
    keyboardType = 'default',
    autoCapitalize = 'sentences',
    style,
    leftIcon,
    ...props
}) => {
    const [focused, setFocused] = useState(false);

    return (
        <View style={[styles.container, style]}>
            {label && (
                <Text style={[styles.label, focused && styles.labelFocused]}>
                    {label}
                </Text>
            )}
            <View
                style={[
                    styles.inputWrapper,
                    focused && styles.inputWrapperFocused,
                    error && styles.inputWrapperError,
                ]}
            >
                {leftIcon && (
                    <Text style={styles.leftIcon}>{leftIcon}</Text>
                )}
                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={COLORS.textMuted}
                    secureTextEntry={secureTextEntry}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    {...props}
                />
            </View>
            {error && <Text style={styles.errorText}>⚠ {error}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: SPACING.md,
    },
    label: {
        fontSize: FONT_SIZES.sm,
        fontWeight: '700',
        color: COLORS.textSecondary,
        marginBottom: 6,
        letterSpacing: 0.3,
    },
    labelFocused: {
        color: COLORS.primary,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.inputBg,
        borderWidth: 1.5,
        borderColor: COLORS.border,
        borderRadius: RADIUS.lg,
        paddingHorizontal: SPACING.md,
        minHeight: 52,
        ...SHADOWS.card,
        shadowOpacity: 0.04,
        elevation: 1,
    },
    inputWrapperFocused: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.white,
        elevation: 3,
        shadowOpacity: 0.08,
    },
    inputWrapperError: {
        borderColor: COLORS.danger,
        backgroundColor: COLORS.dangerLight,
    },
    leftIcon: {
        fontSize: 18,
        marginRight: 8,
    },
    input: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        color: COLORS.textMain,
        paddingVertical: SPACING.sm,
    },
    errorText: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.danger,
        marginTop: 4,
        marginLeft: 4,
    },
});

export default Input;
