import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts, spacing } from '../theme/theme';
import { TimerStatus } from '../types';

interface RoundIndicatorProps {
    currentRound: number;
    totalRounds: number;
    status: TimerStatus;
}

export const RoundIndicator: React.FC<RoundIndicatorProps> = ({
    currentRound,
    totalRounds,
    status,
}) => {
    const getStatusText = (): string => {
        switch (status) {
            case 'idle': return 'READY';
            case 'warmup': return 'WARM UP';
            case 'running': return `ROUND ${currentRound}`;
            case 'rest': return 'REST';
            case 'paused': return 'PAUSED';
            case 'finished': return 'FINISHED';
            default: return '';
        }
    };

    const getStatusColor = (): string => {
        switch (status) {
            case 'warmup': return colors.accent;
            case 'running': return colors.primary;
            case 'rest': return colors.rest;
            case 'paused': return colors.warning;
            case 'finished': return colors.success;
            default: return colors.textSecondary;
        }
    };

    return (
        <View style={styles.container}>
            <Text style={[styles.status, { color: getStatusColor() }]}>
                {getStatusText()}
            </Text>
            {status !== 'idle' && status !== 'finished' && (
                <View style={styles.dotsContainer}>
                    {Array.from({ length: totalRounds }).map((_, i) => (
                        <View
                            key={i}
                            style={[
                                styles.dot,
                                {
                                    backgroundColor:
                                        i < currentRound - 1
                                            ? colors.primary
                                            : i === currentRound - 1 && status === 'running'
                                                ? colors.primary
                                                : colors.surfaceBorder,
                                    width: i === currentRound - 1 && status === 'running' ? 20 : 8,
                                },
                            ]}
                        />
                    ))}
                </View>
            )}
            <Text style={styles.roundCount}>
                {status !== 'idle' && status !== 'finished' ? `${currentRound} / ${totalRounds}` : `${totalRounds} Rounds`}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        gap: spacing.sm,
    },
    status: {
        ...fonts.label,
        letterSpacing: 3,
    },
    dotsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        height: 8,
    },
    dot: {
        height: 8,
        borderRadius: 4,
    },
    roundCount: {
        ...fonts.caption,
        color: colors.textSecondary,
    },
});
