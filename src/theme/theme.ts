export const colors = {
    // Core
    background: '#090A0C',      // Matte Steel Black
    surface: '#121316',         // Scoreboard Panel Plate
    surfaceLight: '#1E1F22',    // Control Panel Grey
    surfaceBorder: '#C59E5F',   // Antique Brass Trim

    // Primary (Red LED)
    primary: '#EF4444',         
    primaryGlow: 'rgba(239, 68, 68, 0.4)',
    primaryDim: 'rgba(239, 68, 68, 0.1)',

    // Accent (Brass/Gold)
    accent: '#C59E5F',          
    accentGlow: 'rgba(197, 158, 95, 0.3)',

    // Status / Indicator colors
    success: '#22C55E',         // Glowing green bulb
    warning: '#EF4444',         // Warning red bulb
    rest: '#3B82F6',            // Blue bulb for rest
    restGlow: 'rgba(59, 130, 246, 0.3)',

    // Text
    text: '#F4F1EA',            // Off-White Retro Paint
    textSecondary: '#A1A1AA',   // Brushed Steel Text
    textTertiary: '#4B4D56',    // Dark Unlit Filament

    // Misc
    white: '#FFFFFF',
    black: '#000000',
    overlay: 'rgba(0, 0, 0, 0.85)',
};

export const fonts = {
    timer: {
        fontSize: 72,
        fontWeight: '900' as const,
        letterSpacing: 2,
        fontFamily: 'monospace',
    },
    timerSmall: {
        fontSize: 48,
        fontWeight: '800' as const,
        letterSpacing: 1,
        fontFamily: 'monospace',
    },
    heading: {
        fontSize: 22,
        fontWeight: '900' as const,
        letterSpacing: 1.5,
        fontFamily: 'monospace',
        textTransform: 'uppercase' as const,
    },
    subheading: {
        fontSize: 15,
        fontWeight: 'bold' as const,
        letterSpacing: 1,
        fontFamily: 'monospace',
        textTransform: 'uppercase' as const,
    },
    body: {
        fontSize: 14,
        fontWeight: '500' as const,
        letterSpacing: 0.5,
        fontFamily: 'monospace',
    },
    caption: {
        fontSize: 11,
        fontWeight: '600' as const,
        letterSpacing: 0.5,
        fontFamily: 'monospace',
    },
    label: {
        fontSize: 10,
        fontWeight: 'bold' as const,
        letterSpacing: 1.5,
        textTransform: 'uppercase' as const,
        fontFamily: 'monospace',
    },
};

export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const borderRadius = {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    round: 999,
};
