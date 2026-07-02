import React, { useRef } from 'react';
import { Pressable, View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, spacing, borderRadius } from '../theme/theme';
import { Preset } from '../types';
import { HapticService } from '../services/HapticService';

interface PresetCardProps {
    preset: Preset;
    onPress: (preset: Preset) => void;
    onLongPress?: (preset: Preset) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const PresetCard: React.FC<PresetCardProps> = ({ preset, onPress, onLongPress }) => {
    const scale = useRef(new Animated.Value(1)).current;

    const animatedStyle = {
        transform: [{ scale: scale }],
    };

    const handlePressIn = () => {
        Animated.spring(scale, {
            toValue: 0.95,
            friction: 5,
            tension: 100,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scale, {
            toValue: 1,
            friction: 5,
            tension: 100,
            useNativeDriver: true,
        }).start();
    };

    const formatConfig = () => {
        const rounds = preset.config.totalRounds;
        const mins = Math.floor(preset.config.roundDuration / 60);
        const secs = preset.config.roundDuration % 60;
        const dur = secs > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : `${mins}MIN`;
        return `${rounds} × ${dur}`;
    };

    return (
        <AnimatedPressable
            onPress={() => { HapticService.buttonPress(); onPress(preset); }}
            onLongPress={() => onLongPress?.(preset)}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={[styles.card, animatedStyle]}
        >
            {/* Rivets in corners */}
            <View style={[styles.rivet, styles.rivetTL]}><View style={styles.rivetSlot} /></View>
            <View style={[styles.rivet, styles.rivetTR]}><View style={styles.rivetSlot} /></View>
            <View style={[styles.rivet, styles.rivetBL]}><View style={styles.rivetSlot} /></View>
            <View style={[styles.rivet, styles.rivetBR]}><View style={styles.rivetSlot} /></View>

            <View style={[styles.iconContainer, { backgroundColor: preset.color + '15', borderColor: preset.color + '40', borderWidth: 1 }]}>
                <Ionicons name={preset.icon as any} size={22} color={preset.color} />
            </View>
            <Text style={styles.name}>{preset.name.toUpperCase()}</Text>
            <Text style={styles.config}>{formatConfig()}</Text>
            
            {preset.isCustom && (
                <View style={[styles.badge, { backgroundColor: '#3B82F620', borderColor: '#3B82F660', borderWidth: 1 }]}>
                    <Text style={[styles.badgeText, { color: '#3B82F6' }]}>CUSTOM</Text>
                </View>
            )}
        </AnimatedPressable>
    );
};

const styles = StyleSheet.create({
    card: {
        flex: 1,
        backgroundColor: '#1E1F22',
        borderRadius: 8,
        padding: spacing.md,
        borderWidth: 2,
        borderColor: '#C59E5F', // Gold/Brass trim
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.xs,
        minHeight: 140,
        position: 'relative',
        // Drop shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 5,
        elevation: 5,
    },
    // Rivets
    rivet: {
        position: 'absolute',
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#5C5E66',
        borderWidth: 0.5,
        borderColor: '#38393F',
        alignItems: 'center',
        justifyContent: 'center',
    },
    rivetSlot: {
        width: 3,
        height: 0.5,
        backgroundColor: '#26272B',
        transform: [{ rotate: '45deg' }],
    },
    rivetTL: { top: 4, left: 4 },
    rivetTR: { top: 4, right: 4 },
    rivetBL: { bottom: 4, left: 4 },
    rivetBR: { bottom: 4, right: 4 },

    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.xs,
    },
    name: {
        fontFamily: 'monospace',
        fontSize: 12,
        fontWeight: 'bold',
        color: '#F4F1EA',
        textAlign: 'center',
    },
    config: {
        fontFamily: 'monospace',
        fontSize: 10,
        color: '#A1A1AA',
        textAlign: 'center',
    },
    badge: {
        paddingHorizontal: spacing.sm,
        paddingVertical: 1,
        borderRadius: 3,
        marginTop: spacing.xs,
    },
    badgeText: {
        fontFamily: 'monospace',
        fontSize: 8,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
});
