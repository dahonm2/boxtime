/**
 * TimerHeader.tsx — Top header section with title, preset name, and settings icon
 *
 * Features:
 * - Timer title
 * - Active workout/session name
 * - Settings icon (decorative)
 * - Subtle bottom border for separation
 */

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { INTERVAL_COLORS } from './IntervalTimerConfig';

interface TimerHeaderProps {
    title?: string;
    presetName: string;
    onSettingsPress?: () => void;
}

export const TimerHeader: React.FC<TimerHeaderProps> = React.memo(({
    title = 'INTERVAL TIMER',
    presetName,
    onSettingsPress,
}) => {
    return (
        <View style={styles.header}>
            <View style={styles.titleSection}>
                <Text style={styles.title}>{title}</Text>
                <View style={styles.presetBadge}>
                    <View style={styles.presetDot} />
                    <Text style={styles.presetName}>{presetName}</Text>
                </View>
            </View>

            <Pressable
                style={styles.settingsButton}
                onPress={onSettingsPress}
                hitSlop={12}
            >
                <Ionicons
                    name="settings-outline"
                    size={20}
                    color={INTERVAL_COLORS.textMuted}
                />
            </Pressable>
        </View>
    );
});

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingVertical: 12,
    },
    titleSection: {
        gap: 4,
    },
    title: {
        fontSize: 11,
        fontWeight: '600',
        color: INTERVAL_COLORS.textMuted,
        letterSpacing: 2,
        textTransform: 'uppercase',
    },
    presetBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    presetDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: INTERVAL_COLORS.warmup,
    },
    presetName: {
        fontSize: 16,
        fontWeight: '600',
        color: INTERVAL_COLORS.textPrimary,
        letterSpacing: 0.3,
    },
    settingsButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: INTERVAL_COLORS.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: INTERVAL_COLORS.surfaceBorder,
    },
});
