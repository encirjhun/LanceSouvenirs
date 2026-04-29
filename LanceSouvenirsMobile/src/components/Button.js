import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    View,
} from 'react-native';
import { COLORS, SPACING, FONT_SIZES, RADIUS, SHADOWS } from '../constants';

const Button = ({
    title,
    onPress,
    variant = 'primary',   // 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost'
    disabled = false,
    loading = false,
    style,
    textStyle,
    icon,
}) => {
    const buttonStyles = [
        styles.button,
        styles[`${variant}Button`],
        disabled && styles.disabledButton,
        style,
    ];

    const labelStyles = [
        styles.buttonText,
        styles[`${variant}Text`],
        disabled && styles.disabledText,
        textStyle,
    ];

    const spinnerColor =
        variant === 'outline' || variant === 'ghost'
            ? COLORS.primary
            : COLORS.white;

    return (
        <TouchableOpacity
            style={buttonStyles}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.82}
        >
            {loading ? (
                <ActivityIndicator color={spinnerColor} size="small" />
            ) : (
                <View style={styles.row}>
                    {icon && <Text style={styles.icon}>{icon}</Text>}
                    <Text style={labelStyles}>{title}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.lg,
        borderRadius: RADIUS.full,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 52,
        ...SHADOWS.card,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        fontSize: FONT_SIZES.md,
        marginRight: 6,
    },

    // Variants – backgrounds
    primaryButton: {
        backgroundColor: COLORS.primary,
    },
    secondaryButton: {
        backgroundColor: COLORS.accent,
    },
    outlineButton: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: COLORS.primary,
        shadowOpacity: 0,
        elevation: 0,
    },
    dangerButton: {
        backgroundColor: COLORS.danger,
    },
    ghostButton: {
        backgroundColor: 'transparent',
        shadowOpacity: 0,
        elevation: 0,
    },
    disabledButton: {
        backgroundColor: COLORS.border,
        opacity: 0.55,
        shadowOpacity: 0,
        elevation: 0,
    },

    // Variants – text
    buttonText: {
        fontSize: FONT_SIZES.md,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    primaryText: { color: COLORS.white },
    secondaryText: { color: COLORS.white },
    outlineText: { color: COLORS.primary },
    dangerText: { color: COLORS.white },
    ghostText: { color: COLORS.primary },
    disabledText: { color: COLORS.textMuted },
});

export default Button;
