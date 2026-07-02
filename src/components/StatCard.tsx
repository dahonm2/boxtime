import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts, spacing, borderRadius } from '../theme/theme';

interface StatCardProps {
    label: string;
    value: string;
    color?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
    label,
    value,
    color = '#EF4444',
}) => {
    return (
        <View style={styles.card}>
            {/* Header/Label */}
            <Text style={styles.label}>{label}</Text>
            
            {/* Glowing LED Screen */}
            <View style={[styles.ledScreen, { borderColor: color + '50' }]}>
                {/* Glowing LED foreground */}
                <Text style={[styles.value, { color, textShadowColor: color }]}>
                    {value.toUpperCase()}
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flex: 1,
        backgroundColor: '#121316',
        borderRadius: 8,
        padding: spacing.md,
        borderWidth: 2,
        borderColor: '#C59E5F', // Antique brass border for panel
        alignItems: 'center',
        gap: spacing.sm,
        // Metallic Panel Bevel
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 5,
        elevation: 5,
    },
    label: {
        ...fonts.label,
        color: '#A1A1AA',
        fontWeight: 'bold',
        fontSize: 9,
        letterSpacing: 1.5,
    },
    ledScreen: {
        backgroundColor: '#0A0000',
        borderRadius: 4,
        borderWidth: 1.5,
        width: '100%',
        paddingVertical: 8,
        paddingHorizontal: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    value: {
        fontFamily: 'monospace',
        fontSize: 16,
        fontWeight: '900',
        letterSpacing: 1,
        textAlign: 'center',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 6,
        includeFontPadding: false,
    },
});
