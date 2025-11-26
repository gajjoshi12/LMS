import { StyleSheet } from 'react-native';
import { COLORS, SIZES, SHADOWS } from './theme';

export const commonStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.background,
    },
    scrollContainer: {
        flexGrow: 1,
        padding: SIZES.padding,
    },

    // Cards
    card: {
        backgroundColor: COLORS.cardBackground,
        borderRadius: SIZES.borderRadius,
        padding: SIZES.padding,
        marginBottom: SIZES.margin,
        ...SHADOWS.medium,
    },

    // Buttons
    button: {
        backgroundColor: COLORS.primary,
        borderRadius: SIZES.borderRadius,
        padding: SIZES.padding,
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOWS.small,
    },
    buttonText: {
        color: COLORS.white,
        fontSize: SIZES.body,
        fontWeight: 'bold',
    },
    buttonSecondary: {
        backgroundColor: COLORS.secondary,
    },
    buttonOutline: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: COLORS.primary,
    },
    buttonOutlineText: {
        color: COLORS.primary,
    },

    // Input
    input: {
        backgroundColor: COLORS.white,
        borderRadius: SIZES.borderRadius,
        padding: SIZES.padding,
        fontSize: SIZES.body,
        borderWidth: 1,
        borderColor: COLORS.lightGray,
        marginBottom: SIZES.margin,
    },
    inputLabel: {
        fontSize: SIZES.small,
        color: COLORS.textSecondary,
        marginBottom: 8,
        fontWeight: '600',
    },

    // Text
    title: {
        fontSize: SIZES.h2,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
        marginBottom: SIZES.margin,
    },
    subtitle: {
        fontSize: SIZES.h4,
        fontWeight: '600',
        color: COLORS.textPrimary,
        marginBottom: 8,
    },
    bodyText: {
        fontSize: SIZES.body,
        color: COLORS.textPrimary,
        lineHeight: 24,
    },
    smallText: {
        fontSize: SIZES.small,
        color: COLORS.textSecondary,
    },

    // Layout
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    spaceBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    // Progress
    progressBar: {
        height: 8,
        backgroundColor: COLORS.lightGray,
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: COLORS.secondary,
    },

    // Badge
    badge: {
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 4,
    },
    badgeText: {
        color: COLORS.white,
        fontSize: SIZES.tiny,
        fontWeight: 'bold',
    },

    // Error
    errorText: {
        color: COLORS.error,
        fontSize: SIZES.small,
        marginTop: 4,
    },
});

export default commonStyles;
