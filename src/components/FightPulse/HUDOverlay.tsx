/**
 * HUDOverlay.tsx — Futuristic Combat HUD Overlay
 *
 * This component provides the sci-fi combat interface surrounding the energy core:
 * - Round number display (emerges from smoke particles on round start)
 * - Phase label (FIGHT / REST / WARMUP / PAUSED)
 * - Time readout in small HUD text (non-traditional, tucked in the corner)
 * - Round progress indicator (energy bars, not dots)
 * - HUD scan lines and grid effects
 * - Status indicators (energy level percentage)
 */

import React, { useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { COLORS, CELL_COUNT } from './EnergyCoreConfig';
import { formatTime } from '../../utils/formatTime';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface HUDOverlayProps {
    status: 'idle' | 'warmup' | 'running' | 'rest' | 'paused' | 'finished';
    currentRound: number;
    totalRounds: number;
    timeRemaining: number;
    totalTime: number;
    progress: number;
    activePresetName: string;
}

export const HUDOverlay: React.FC<HUDOverlayProps> = React.memo(({
    status,
    currentRound,
    totalRounds,
    timeRemaining,
    totalTime,
    progress,
    activePresetName,
}) => {
    const isRunning = status === 'running';
    const isRest = status === 'rest';
    const isPaused = status === 'paused';
    const isIdle = status === 'idle';
    const isFinished = status === 'finished';
    const isWarmup = status === 'warmup';
    const isCritical = isRunning && timeRemaining <= 10 && timeRemaining > 0;
    const isFinalCountdown = isRunning && timeRemaining <= 3 && timeRemaining > 0;

    // ─── Animated values ─────────────────────────────────────
    const roundLabelOpacity = useRef(new Animated.Value(0)).current;
    const roundLabelScale = useRef(new Animated.Value(0.5)).current;
    const phaseLabelOpacity = useRef(new Animated.Value(1)).current;
    const countdownNumberScale = useRef(new Animated.Value(0)).current;
    const countdownNumberOpacity = useRef(new Animated.Value(0)).current;
    const hudLinesPulse = useRef(new Animated.Value(0.3)).current;
    const scanLineY = useRef(new Animated.Value(0)).current;
    const energyPercentFlash = useRef(new Animated.Value(1)).current;
    const prevSecRef = useRef(Math.ceil(timeRemaining));
    const prevRoundRef = useRef(currentRound);
    const prevStatusRef = useRef(status);

    // ─── Round transition animation ─────────────────────────
    useEffect(() => {
        if (
            (status === 'running' && prevStatusRef.current !== 'running') ||
            (currentRound !== prevRoundRef.current && status === 'running')
        ) {
            // Round number entrance animation
            roundLabelScale.setValue(0.3);
            roundLabelOpacity.setValue(0);

            Animated.sequence([
                Animated.parallel([
                    Animated.timing(roundLabelScale, {
                        toValue: 1.3,
                        duration: 300,
                        easing: Easing.out(Easing.back(2)),
                        useNativeDriver: true,
                    }),
                    Animated.timing(roundLabelOpacity, {
                        toValue: 1,
                        duration: 200,
                        useNativeDriver: true,
                    }),
                ]),
                Animated.timing(roundLabelScale, {
                    toValue: 1,
                    duration: 200,
                    easing: Easing.out(Easing.ease),
                    useNativeDriver: true,
                }),
            ]).start();
        }
        prevRoundRef.current = currentRound;
        prevStatusRef.current = status;
    }, [currentRound, status]);

    // ─── Final countdown numbers ─────────────────────────────
    useEffect(() => {
        const currentSec = Math.ceil(timeRemaining);
        if (isFinalCountdown && currentSec !== prevSecRef.current) {
            countdownNumberScale.setValue(0.3);
            countdownNumberOpacity.setValue(0);

            Animated.parallel([
                Animated.sequence([
                    Animated.timing(countdownNumberScale, {
                        toValue: 2.5,
                        duration: 200,
                        easing: Easing.out(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(countdownNumberScale, {
                        toValue: 2,
                        duration: 300,
                        useNativeDriver: true,
                    }),
                ]),
                Animated.sequence([
                    Animated.timing(countdownNumberOpacity, {
                        toValue: 0.25,
                        duration: 150,
                        useNativeDriver: true,
                    }),
                    Animated.timing(countdownNumberOpacity, {
                        toValue: 0.08,
                        duration: 350,
                        useNativeDriver: true,
                    }),
                ]),
            ]).start();
        }
        prevSecRef.current = currentSec;
    }, [timeRemaining, isFinalCountdown]);

    // ─── HUD scan line animation ─────────────────────────────
    useEffect(() => {
        if (!isIdle && !isFinished) {
            Animated.loop(
                Animated.timing(scanLineY, {
                    toValue: 1,
                    duration: 4000,
                    easing: Easing.linear,
                    useNativeDriver: true,
                })
            ).start();

            Animated.loop(
                Animated.sequence([
                    Animated.timing(hudLinesPulse, {
                        toValue: 0.6,
                        duration: 2000,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(hudLinesPulse, {
                        toValue: 0.2,
                        duration: 2000,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        }
    }, [isIdle, isFinished]);

    // ─── Energy percentage flash on change ───────────────────
    useEffect(() => {
        if (isCritical) {
            Animated.sequence([
                Animated.timing(energyPercentFlash, {
                    toValue: 1.2,
                    duration: 100,
                    useNativeDriver: true,
                }),
                Animated.timing(energyPercentFlash, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [Math.ceil(timeRemaining)]);

    // ─── Derived display values ──────────────────────────────
    const phaseLabel = useMemo(() => {
        switch (status) {
            case 'idle': return 'STANDBY';
            case 'warmup': return 'WARM UP';
            case 'running': return isFinalCountdown ? 'CRITICAL' : isCritical ? 'WARNING' : 'FIGHT';
            case 'rest': return 'RECOVER';
            case 'paused': return 'HOLD';
            case 'finished': return 'COMPLETE';
            default: return '';
        }
    }, [status, isCritical, isFinalCountdown]);

    const phaseLabelColor = useMemo(() => {
        switch (status) {
            case 'warmup': return COLORS.sparkYellow; // Heritage Gold
            case 'running':
                if (isFinalCountdown) return COLORS.energyCritical;
                if (isCritical) return COLORS.energyLow;
                return COLORS.plasmaCore;
            case 'rest': return COLORS.restPlasma;
            case 'paused': return COLORS.sparkOrange; // Heritage Amber
            case 'finished': return '#5B7A61';       // Heritage Sage Green
            default: return COLORS.hudText;
        }
    }, [status, isCritical, isFinalCountdown]);

    const energyPercent = Math.round(progress * 100);
    const displayTime = formatTime(Math.ceil(timeRemaining));

    const scanLineTranslateY = scanLineY.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 600],
    });

    return (
        <View style={styles.container} pointerEvents="none">
            {/* ─── Background countdown numbers (final 3s) ─── */}
            {isFinalCountdown && (
                <Animated.View style={[styles.bgCountdownContainer, {
                    opacity: countdownNumberOpacity,
                    transform: [{ scale: countdownNumberScale }],
                }]}>
                    <Text style={styles.bgCountdownText}>
                        {Math.ceil(timeRemaining)}
                    </Text>
                </Animated.View>
            )}

            {/* ─── Scan line ─────────────────────────────────── */}
            <Animated.View
                style={[
                    styles.scanLine,
                    {
                        opacity: hudLinesPulse,
                        transform: [{ translateY: scanLineTranslateY }],
                    },
                ]}
            />

            {/* ─── Top HUD Section ──────────────────────────── */}
            <View style={styles.topHUD}>
                {/* Preset name */}
                <Text style={styles.presetLabel}>
                    {activePresetName.toUpperCase()}
                </Text>

                {/* Phase label */}
                <Animated.View style={{
                    opacity: phaseLabelOpacity,
                    transform: [{ scale: roundLabelScale }],
                }}>
                    <Text style={[styles.phaseLabel, { color: phaseLabelColor }]}>
                        {phaseLabel}
                    </Text>
                </Animated.View>

                {/* Round number */}
                {!isIdle && !isFinished && (
                    <Animated.View style={{
                        opacity: roundLabelOpacity,
                    }}>
                        <Text style={styles.roundLabel}>
                            {isRest ? `REST — R${currentRound}` : isWarmup ? 'PREPARE' : `ROUND ${currentRound}`}
                        </Text>
                    </Animated.View>
                )}
            </View>

            {/* ─── Left HUD Panel ────────────────────────────── */}
            <View style={styles.leftPanel}>
                {/* Energy percentage */}
                <View style={styles.hudDataRow}>
                    <Text style={styles.hudDataLabel}>ENERGY</Text>
                    <Animated.Text style={[
                        styles.hudDataValue,
                        {
                            color: isCritical ? COLORS.energyCritical : isRest ? COLORS.restPlasma : COLORS.plasmaCore,
                            transform: [{ scale: energyPercentFlash }],
                        },
                    ]}>
                        {energyPercent}%
                    </Animated.Text>
                </View>

                {/* Time readout */}
                <View style={styles.hudDataRow}>
                    <Text style={styles.hudDataLabel}>TIME</Text>
                    <Text style={[styles.hudDataValue, {
                        color: isCritical ? COLORS.energyCritical : COLORS.hudTextBright,
                    }]}>
                        {displayTime}
                    </Text>
                </View>
            </View>

            {/* ─── Right HUD Panel ───────────────────────────── */}
            <View style={styles.rightPanel}>
                {/* Round count */}
                <View style={[styles.hudDataRow, { alignItems: 'flex-end' }]}>
                    <Text style={styles.hudDataLabel}>RND</Text>
                    <Text style={[styles.hudDataValue, { color: COLORS.hudTextBright }]}>
                        {currentRound}/{totalRounds}
                    </Text>
                </View>

                {/* Round energy bars */}
                <View style={styles.roundBars}>
                    {Array.from({ length: Math.min(totalRounds, 12) }).map((_, i) => (
                        <View
                            key={i}
                            style={[
                                styles.roundBar,
                                {
                                    backgroundColor: i < currentRound - 1
                                        ? COLORS.plasmaCore
                                        : i === currentRound - 1 && isRunning
                                            ? phaseLabelColor
                                            : 'rgba(197, 158, 95, 0.1)',
                                    width: i === currentRound - 1 && isRunning ? 18 : 8,
                                    opacity: i < currentRound ? 1 : 0.3,
                                },
                            ]}
                        />
                    ))}
                </View>
            </View>

            {/* ─── Bottom HUD ────────────────────────────────── */}
            <View style={styles.bottomHUD}>
                {/* Decorative HUD elements */}
                <View style={styles.hudDecorLine} />
                <Text style={styles.hudFooterText}>
                    {isIdle
                        ? 'TAP TO ENGAGE'
                        : isPaused
                            ? 'TAP TO RESUME'
                            : isFinished
                                ? 'SESSION COMPLETE'
                                : '◀ SWIPE ▶'
                    }
                </Text>
                <View style={styles.hudDecorLine} />
            </View>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },
    // ─── Background countdown ────────────────────────────────
    bgCountdownContainer: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
    },
    bgCountdownText: {
        fontSize: 200,
        fontWeight: '900',
        color: COLORS.countdownText,
        fontFamily: 'monospace',
    },
    // ─── Scan line ───────────────────────────────────────────
    scanLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 1,
        backgroundColor: COLORS.hudLine,
    },
    // ─── Top HUD ────────────────────────────────────────────
    topHUD: {
        alignItems: 'center',
        paddingTop: 8,
        gap: 6,
    },
    presetLabel: {
        fontSize: 10,
        fontWeight: '600',
        color: COLORS.hudText,
        letterSpacing: 4,
    },
    phaseLabel: {
        fontSize: 28,
        fontWeight: '800',
        letterSpacing: 8,
    },
    roundLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.hudTextBright,
        letterSpacing: 3,
    },
    // ─── Left Panel ─────────────────────────────────────────
    leftPanel: {
        position: 'absolute',
        left: 16,
        top: '38%',
        gap: 16,
    },
    // ─── Right Panel ────────────────────────────────────────
    rightPanel: {
        position: 'absolute',
        right: 16,
        top: '38%',
        alignItems: 'flex-end',
        gap: 16,
    },
    // ─── HUD Data ───────────────────────────────────────────
    hudDataRow: {
        gap: 2,
    },
    hudDataLabel: {
        fontSize: 9,
        fontWeight: '600',
        color: COLORS.hudText,
        letterSpacing: 2,
    },
    hudDataValue: {
        fontSize: 18,
        fontWeight: '700',
        fontFamily: 'monospace',
        fontVariant: ['tabular-nums'],
        letterSpacing: 1,
    },
    // ─── Round bars ─────────────────────────────────────────
    roundBars: {
        flexDirection: 'row',
        gap: 3,
        alignItems: 'flex-end',
        height: 20,
    },
    roundBar: {
        height: 3,
        borderRadius: 1.5,
    },
    // ─── Bottom HUD ─────────────────────────────────────────
    bottomHUD: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        paddingBottom: 8,
    },
    hudDecorLine: {
        flex: 1,
        height: 1,
        backgroundColor: COLORS.hudLine,
    },
    hudFooterText: {
        fontSize: 10,
        fontWeight: '600',
        color: COLORS.hudText,
        letterSpacing: 3,
    },
});
