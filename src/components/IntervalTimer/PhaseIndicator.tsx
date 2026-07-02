/**
 * PhaseIndicator.tsx — Displays the current timer phase and round info
 *
 * Features:
 * - Phase label (WORK, REST, WARMUP, etc.) with phase-aware color
 * - Round progress indicator with dots
 * - Round counter text
 * - Next interval preview
 * - Fade/scale animations on phase transitions
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { INTERVAL_COLORS, PHASE_LABELS, ANIM, getPhaseColor } from './IntervalTimerConfig';
import { TimerStatus } from '../../types';

interface PhaseIndicatorProps {
    status: TimerStatus;
    currentRound: number;
    totalRounds: number;
    nextPhaseLabel?: string;
}

export const PhaseIndicator: React.FC<PhaseIndicatorProps> = React.memo(({
    status,
    currentRound,
    totalRounds,
    nextPhaseLabel,
}) => {
    const fadeAnim = useRef(new Animated.Value(1)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const prevStatus = useRef(status);

    // Animate phase transitions
    useEffect(() => {
        if (prevStatus.current !== status) {
            Animated.sequence([
                Animated.parallel([
                    Animated.timing(fadeAnim, {
                        toValue: 0,
                        duration: ANIM.fadeOut * 0.5,
                        useNativeDriver: true,
                    }),
                    Animated.timing(scaleAnim, {
                        toValue: 0.85,
                        duration: ANIM.fadeOut * 0.5,
                        useNativeDriver: true,
                    }),
                ]),
                Animated.parallel([
                    Animated.timing(fadeAnim, {
                        toValue: 1,
                        duration: ANIM.fadeIn,
                        easing: Easing.out(Easing.back(1.2)),
                        useNativeDriver: true,
                    }),
                    Animated.timing(scaleAnim, {
                        toValue: 1,
                        duration: ANIM.fadeIn,
                        easing: Easing.out(Easing.back(1.2)),
                        useNativeDriver: true,
                    }),
                ]),
            ]).start();
            prevStatus.current = status;
        }
    }, [status]);

    const phaseColor = getPhaseColor(status);
    const phaseLabel = PHASE_LABELS[status] || 'READY';

    const isActivePhase = status !== 'idle' && status !== 'finished';

    // Compute next phase preview text
    const getNextPhaseText = (): string => {
        if (status === 'warmup') return 'Next: ROUND 1';
        if (status === 'running') {
            if (currentRound >= totalRounds) return 'Next: FINISH';
            return 'Next: REST';
        }
        if (status === 'rest') return `Next: ROUND ${currentRound + 1}`;
        return '';
    };

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    opacity: fadeAnim,
                    transform: [{ scale: scaleAnim }],
                },
            ]}
        >
            {/* Phase Label */}
            <View style={[styles.phaseBadge, { borderColor: phaseColor }]}>
                <View style={[styles.phaseDot, { backgroundColor: phaseColor }]} />
                <Text style={[styles.phaseLabel, { color: phaseColor }]}>
                    {phaseLabel}
                </Text>
            </View>

            {/* Round Counter */}
            {isActivePhase && (
                <View style={styles.roundSection}>
                    {/* Dot indicators */}
                    <View style={styles.dotsRow}>
                        {Array.from({ length: Math.min(totalRounds, 20) }).map((_, i) => {
                            const isCompleted = i < currentRound - 1;
                            const isCurrent = i === currentRound - 1 && status === 'running';
                            return (
                                <View
                                    key={`dot-${i}`}
                                    style={[
                                        styles.dot,
                                        {
                                            backgroundColor: isCompleted
                                                ? phaseColor
                                                : isCurrent
                                                    ? phaseColor
                                                    : INTERVAL_COLORS.textTertiary,
                                            width: isCurrent ? 18 : 6,
                                            opacity: isCompleted || isCurrent ? 1 : 0.3,
                                        },
                                    ]}
                                />
                            );
                        })}
                    </View>

                    {/* Round text */}
                    <Text style={styles.roundText}>
                        Round {currentRound} of {totalRounds}
                    </Text>
                </View>
            )}

            {/* Idle state - show total rounds */}
            {status === 'idle' && (
                <Text style={styles.idleRoundsText}>
                    {totalRounds} Rounds
                </Text>
            )}

            {/* Finished state */}
            {status === 'finished' && (
                <Text style={styles.finishedText}>
                    All {totalRounds} rounds complete
                </Text>
            )}

            {/* Next interval preview */}
            {isActivePhase && status !== 'paused' && (
                <Text style={styles.nextPhaseText}>
                    {getNextPhaseText()}
                </Text>
            )}
        </Animated.View>
    );
});

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        gap: 10,
    },
    phaseBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        gap: 8,
    },
    phaseDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    phaseLabel: {
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 3,
        textTransform: 'uppercase',
    },
    roundSection: {
        alignItems: 'center',
        gap: 8,
    },
    dotsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        flexWrap: 'wrap',
        justifyContent: 'center',
        maxWidth: 280,
    },
    dot: {
        height: 6,
        borderRadius: 3,
    },
    roundText: {
        fontSize: 14,
        fontWeight: '500',
        color: INTERVAL_COLORS.textSecondary,
        letterSpacing: 0.5,
    },
    idleRoundsText: {
        fontSize: 15,
        fontWeight: '500',
        color: INTERVAL_COLORS.textSecondary,
        letterSpacing: 0.5,
    },
    finishedText: {
        fontSize: 14,
        fontWeight: '500',
        color: INTERVAL_COLORS.textSecondary,
        letterSpacing: 0.3,
    },
    nextPhaseText: {
        fontSize: 12,
        fontWeight: '400',
        color: INTERVAL_COLORS.textMuted,
        letterSpacing: 0.5,
        marginTop: 2,
    },
});
