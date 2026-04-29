// API Configuration
export const API_BASE_URL = 'http://192.168.1.25:3000';

// ─── Color Palette ──────────────────────────────────────────────────────────
export const COLORS = {
    // Brand
    primary: '#0a3d62',
    primaryDark: '#072c48',
    primaryLight: '#1a5276',
    accent: '#c0392b',
    accentHover: '#a93226',
    accentLight: '#e74c3c',

    // Backgrounds
    background: '#f0f4f8',
    surface: '#ffffff',
    cardBg: '#ffffff',
    overlay: 'rgba(10, 61, 98, 0.55)',

    // Text
    white: '#ffffff',
    textMain: '#1a202c',
    textSecondary: '#4a5568',
    textMuted: '#718096',

    // UI
    border: '#e2e8f0',
    borderLight: '#edf2f7',
    inputBg: '#f7fafc',

    // Status
    success: '#27ae60',
    successLight: '#d4edda',
    danger: '#e74c3c',
    dangerLight: '#fdecea',
    warning: '#f39c12',
    warningLight: '#fef3cd',
    info: '#3498db',
};

// ─── Gradients (used as LinearGradient colors arrays) ────────────────────────
export const GRADIENTS = {
    hero: ['#0a3d62', '#1a6ea8'],
    heroDark: ['#072c48', '#0a3d62'],
    accent: ['#c0392b', '#e74c3c'],
    gold: ['#f39c12', '#e67e22'],
    silver: ['#95a5a6', '#7f8c8d'],
    vip: ['#8e44ad', '#6c3483'],
};

// ─── Tier Information ────────────────────────────────────────────────────────
export const TIERS = {
    Regular: { discount: 0, color: '#718096', gradient: ['#718096', '#95a5a6'], icon: '👤' },
    Silver: { discount: 0.05, color: '#95a5a6', gradient: ['#95a5a6', '#bdc3c7'], icon: '🥈' },
    Gold: { discount: 0.10, color: '#e67e22', gradient: ['#f39c12', '#e67e22'], icon: '🥇' },
    VIP: { discount: 0.15, color: '#8e44ad', gradient: ['#8e44ad', '#6c3483'], icon: '👑' },
};

// ─── Spacing ─────────────────────────────────────────────────────────────────
export const SPACING = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

// ─── Font Sizes ───────────────────────────────────────────────────────────────
export const FONT_SIZES = {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 22,
    xxl: 28,
    xxxl: 36,
};

// ─── Border Radius ────────────────────────────────────────────────────────────
export const RADIUS = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    full: 9999,
};

// ─── Shadow Presets ───────────────────────────────────────────────────────────
export const SHADOWS = {
    card: {
        shadowColor: '#1a202c',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    elevated: {
        shadowColor: '#1a202c',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 8,
    },
    hero: {
        shadowColor: '#0a3d62',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 12,
    },
};
