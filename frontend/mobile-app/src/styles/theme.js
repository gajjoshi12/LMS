// Belgian Waffle Theme Colors
export const COLORS = {
    // Primary - Warm waffle browns and golds
    primary: '#8B4513',      // Saddle brown (waffle color)
    primaryDark: '#654321',  // Dark brown
    primaryLight: '#D2691E', // Chocolate

    // Secondary - Belgian gold and cream
    secondary: '#FFD700',    // Gold
    secondaryLight: '#FFF8DC', // Cornsilk (cream)

    // Accent
    accent: '#FF6347',       // Tomato (for CTAs)
    accentLight: '#FFA07A',  // Light salmon

    // Neutrals
    white: '#FFFFFF',
    black: '#000000',
    gray: '#808080',
    lightGray: '#D3D3D3',
    darkGray: '#4A4A4A',

    // Status
    success: '#28a745',
    error: '#dc3545',
    warning: '#ffc107',
    info: '#17a2b8',

    // Backgrounds
    background: '#F5F5F5',
    cardBackground: '#FFFFFF',

    // Text
    textPrimary: '#333333',
    textSecondary: '#666666',
    textLight: '#999999',
};

export const FONTS = {
    regular: 'System',
    medium: 'System',
    bold: 'System',
    light: 'System',
};

export const SIZES = {
    // Font sizes
    h1: 32,
    h2: 24,
    h3: 20,
    h4: 18,
    body: 16,
    small: 14,
    tiny: 12,

    // Spacing
    padding: 16,
    margin: 16,
    borderRadius: 8,

    // Icon sizes
    icon: 24,
    iconSmall: 16,
    iconLarge: 32,
};

export const SHADOWS = {
    small: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    medium: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
    },
    large: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
};

export default { COLORS, FONTS, SIZES, SHADOWS };
