/**
 * EnergyCoreStack.tsx — The central vertical energy core
 *
 * This is the heart of the Fight Pulse system. It contains:
 * - A vertical stack of EnergyCell components
 * - The plasma spine running through the center
 * - Shockwave propagation on each second tick
 * - Spark ejection system
 * - Warning streak effects
 *
 * The stack is rendered bottom-to-top (cell 0 = bottom, cell N-1 = top).
 * Active cells fill from bottom up.
 * As time depletes, cells shatter from top down.
 */

import React, { useEffect, useRef, useMemo, useCallback } from 'react';
import { View, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { EnergyCell } from './EnergyCell';
import {
    CELL_COUNT,
    CELL_HEIGHT,
    CELL_GAP,
    CELL_WIDTH,
    CORE_WIDTH,
    COLORS,
} from './EnergyCoreConfig';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const STACK_HEIGHT = CELL_COUNT * (CELL_HEIGHT + CELL_GAP);

interface EnergyCoreStackProps {
    /** 0-1, percentage of time remaining */
    progress: number;
    /** Timer status */
    status: 'idle' | 'warmup' | 'running' | 'rest' | 'paused' | 'finished';
    /** Remaining seconds (for critical phase) */
    timeRemaining: number;
    /** Total seconds in this phase */
    totalTime: number;
    /** Current round number */
    currentRound: number;
    /** Total rounds */
    totalRounds: number;
}

export const EnergyCoreStack: React.FC<EnergyCoreStackProps> = React.memo(({
    progress,
    status,
    timeRemaining,
    totalTime,
    currentRound,
    totalRounds,
}) => {
    // ─── Derived state ───────────────────────────────────────
    const activeCells = Math.max(0, Math.ceil(progress * CELL_COUNT));
    const isRunning = status === 'running';
    const isRest = status === 'rest';
    const isPaused = status === 'paused';
    const isIdle = status === 'idle';
    const isFinished = status === 'finished';
    const isWarmup = status === 'warmup';
    const isCritical = isRunning && timeRemaining <= 10 && timeRemaining > 0;
    const isFinalCountdown = isRunning && timeRemaining <= 3 && timeRemaining > 0;

    // Determine which cell is the current depletion frontier
    const depletingCellIndex = activeCells - 1;

    // Final countdown: which cells to explode (top 3 remaining)
    const explodingCell = useMemo(() => {
        if (!isFinalCountdown) return -1;
        const secondsLeft = Math.ceil(timeRemaining);
        // Explode from top of active stack down
        return activeCells - 1;
    }, [isFinalCountdown, timeRemaining, activeCells]);

    // ─── Animated values ─────────────────────────────────────
    const coreGlowOpacity = useRef(new Animated.Value(0.3)).current;
    const coreGlowScale = useRef(new Animated.Value(1)).current;
    const spineOpacity = useRef(new Animated.Value(0.5)).current;
    const impactScale = useRef(new Animated.Value(1)).current;
    const shockwaveOpacity = useRef(new Animated.Value(0)).current;
    const shockwaveScale = useRef(new Animated.Value(0.5)).current;
    const screenPulse = useRef(new Animated.Value(0)).current;
    const warningStreakY = useRef(new Animated.Value(STACK_HEIGHT)).current;
    const warningStreakOpacity = useRef(new Animated.Value(0)).current;
    const prevSecRef = useRef(Math.ceil(timeRemaining));
    const sparkAnims = useRef(
        Array.from({ length: 6 }, () => ({
            opacity: new Animated.Value(0),
            translateX: new Animated.Value(0),
            translateY: new Animated.Value(0),
            scale: new Animated.Value(0),
        }))
    ).current;

    // ─── Per-second punch impact ─────────────────────────────
    useEffect(() => {
        const currentSec = Math.ceil(timeRemaining);
        if (currentSec !== prevSecRef.current && (isRunning || isWarmup)) {
            // Punch impact animation
            Animated.sequence([
                Animated.parallel([
                    Animated.timing(impactScale, {
                        toValue: 0.96,
                        duration: 60,
                        easing: Easing.in(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(coreGlowScale, {
                        toValue: 1.15,
                        duration: 80,
                        useNativeDriver: true,
                    }),
                ]),
                Animated.parallel([
                    Animated.timing(impactScale, {
                        toValue: 1,
                        duration: 200,
                        easing: Easing.out(Easing.back(1.3)),
                        useNativeDriver: true,
                    }),
                    Animated.timing(coreGlowScale, {
                        toValue: 1,
                        duration: 300,
                        easing: Easing.out(Easing.ease),
                        useNativeDriver: true,
                    }),
                ]),
            ]).start();

            // Shockwave
            shockwaveOpacity.setValue(0.6);
            shockwaveScale.setValue(0.8);
            Animated.parallel([
                Animated.timing(shockwaveOpacity, {
                    toValue: 0,
                    duration: 400,
                    useNativeDriver: true,
                }),
                Animated.timing(shockwaveScale, {
                    toValue: 1.8,
                    duration: 400,
                    easing: Easing.out(Easing.ease),
                    useNativeDriver: true,
                }),
            ]).start();

            // Sparks
            fireSparks();

            // Screen pulse during final countdown
            if (isFinalCountdown) {
                screenPulse.setValue(0.4);
                Animated.timing(screenPulse, {
                    toValue: 0,
                    duration: 500,
                    useNativeDriver: true,
                }).start();
            }
        }
        prevSecRef.current = currentSec;
    }, [timeRemaining, isRunning, isWarmup, isFinalCountdown]);

    // ─── Spark ejection ──────────────────────────────────────
    const fireSparks = useCallback(() => {
        sparkAnims.forEach((spark, i) => {
            const delay = i * 30;
            const angle = (Math.PI * 2 * i) / sparkAnims.length + (Math.random() - 0.5);
            const distance = 30 + Math.random() * 50;
            const dx = Math.cos(angle) * distance;
            const dy = Math.sin(angle) * distance;

            setTimeout(() => {
                spark.opacity.setValue(1);
                spark.scale.setValue(0.8 + Math.random() * 0.4);
                spark.translateX.setValue(0);
                spark.translateY.setValue(0);

                Animated.parallel([
                    Animated.timing(spark.opacity, {
                        toValue: 0,
                        duration: 300 + Math.random() * 200,
                        useNativeDriver: true,
                    }),
                    Animated.timing(spark.translateX, {
                        toValue: dx,
                        duration: 300,
                        easing: Easing.out(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(spark.translateY, {
                        toValue: dy,
                        duration: 300,
                        easing: Easing.out(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(spark.scale, {
                        toValue: 0,
                        duration: 400,
                        useNativeDriver: true,
                    }),
                ]).start();
            }, delay);
        });
    }, [sparkAnims]);

    // ─── Warning streaks (red lines traveling upward) ────────
    useEffect(() => {
        if (isCritical && !isPaused) {
            const streakLoop = Animated.loop(
                Animated.sequence([
                    Animated.parallel([
                        Animated.timing(warningStreakY, {
                            toValue: -20,
                            duration: 800,
                            easing: Easing.linear,
                            useNativeDriver: true,
                        }),
                        Animated.sequence([
                            Animated.timing(warningStreakOpacity, {
                                toValue: 0.7,
                                duration: 200,
                                useNativeDriver: true,
                            }),
                            Animated.timing(warningStreakOpacity, {
                                toValue: 0,
                                duration: 600,
                                useNativeDriver: true,
                            }),
                        ]),
                    ]),
                    Animated.timing(warningStreakY, {
                        toValue: STACK_HEIGHT,
                        duration: 0,
                        useNativeDriver: true,
                    }),
                ])
            );
            streakLoop.start();
            return () => streakLoop.stop();
        } else {
            Animated.timing(warningStreakOpacity, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }).start();
        }
    }, [isCritical, isPaused]);

    // ─── Core glow ambient animation ─────────────────────────
    useEffect(() => {
        if ((isRunning || isRest || isWarmup) && !isPaused) {
            const targetOpacity = isFinalCountdown ? 0.9 : isCritical ? 0.6 : isRest ? 0.4 : 0.3;
            Animated.timing(coreGlowOpacity, {
                toValue: targetOpacity,
                duration: 500,
                useNativeDriver: true,
            }).start();

            Animated.loop(
                Animated.sequence([
                    Animated.timing(spineOpacity, {
                        toValue: isRest ? 0.6 : 0.8,
                        duration: isRest ? 1500 : 800,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(spineOpacity, {
                        toValue: isRest ? 0.3 : 0.4,
                        duration: isRest ? 1500 : 800,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        } else if (isIdle || isFinished) {
            Animated.timing(coreGlowOpacity, {
                toValue: 0.15,
                duration: 600,
                useNativeDriver: true,
            }).start();
        }
    }, [isRunning, isRest, isWarmup, isPaused, isCritical, isFinalCountdown, isIdle, isFinished]);

    // ─── Spine color ─────────────────────────────────────────
    const spineColor = useMemo(() => {
        if (isRest) return COLORS.restPlasma;
        if (isFinalCountdown) return COLORS.energyCritical;
        if (isCritical) return COLORS.energyLow;
        return COLORS.plasmaCore;
    }, [isRest, isCritical, isFinalCountdown]);

    const coreGlowColor = useMemo(() => {
        if (isRest) return COLORS.restGlow;
        if (isFinalCountdown || isCritical) return COLORS.plasmaCritical;
        return COLORS.plasmaGlow;
    }, [isRest, isCritical, isFinalCountdown]);

    // ─── Render ──────────────────────────────────────────────
    return (
        <View style={styles.container}>
            {/* Screen pulse overlay (final countdown) */}
            <Animated.View
                style={[
                    styles.screenPulseOverlay,
                    {
                        opacity: screenPulse,
                        backgroundColor: COLORS.plasmaCritical,
                    },
                ]}
                pointerEvents="none"
            />

            {/* Core glow backdrop */}
            <Animated.View
                style={[
                    styles.coreGlow,
                    {
                        opacity: coreGlowOpacity,
                        backgroundColor: coreGlowColor,
                        transform: [{ scale: coreGlowScale }],
                    },
                ]}
            />

            {/* Shockwave ring */}
            <Animated.View
                style={[
                    styles.shockwave,
                    {
                        opacity: shockwaveOpacity,
                        transform: [{ scale: shockwaveScale }],
                        borderColor: isCritical ? COLORS.energyCritical : COLORS.plasmaCore,
                    },
                ]}
            />

            {/* Plasma spine (vertical line through center) */}
            <Animated.View
                style={[
                    styles.plasmaSpine,
                    {
                        opacity: spineOpacity,
                        backgroundColor: spineColor,
                        height: STACK_HEIGHT + 40,
                        shadowColor: spineColor,
                    },
                ]}
            />

            {/* Warning streaks */}
            <Animated.View
                style={[
                    styles.warningStreak,
                    {
                        opacity: warningStreakOpacity,
                        transform: [{ translateY: warningStreakY }],
                    },
                ]}
            />

            {/* Energy cell stack — impact scale wrapper */}
            <Animated.View
                style={[
                    styles.cellStack,
                    {
                        transform: [{ scale: impactScale }],
                    },
                ]}
            >
                {Array.from({ length: CELL_COUNT }).map((_, i) => {
                    // Cells render bottom-to-top: index 0 = bottom of visual stack
                    // but in the array, 0 renders first (top), so reverse
                    const cellIndex = CELL_COUNT - 1 - i;
                    return (
                        <EnergyCell
                            key={cellIndex}
                            index={cellIndex}
                            isActive={cellIndex < activeCells}
                            isCurrentlyDepleting={cellIndex === depletingCellIndex}
                            energyRatio={progress}
                            isRest={isRest}
                            isCritical={isCritical}
                            isFinalCountdown={isFinalCountdown}
                            isExploding={cellIndex === explodingCell && isFinalCountdown}
                            isPaused={isPaused}
                            intensity={0}
                        />
                    );
                })}
            </Animated.View>

            {/* Sparks */}
            {sparkAnims.map((spark, i) => (
                <Animated.View
                    key={`spark-${i}`}
                    style={[
                        styles.spark,
                        {
                            opacity: spark.opacity,
                            transform: [
                                { translateX: spark.translateX },
                                { translateY: spark.translateY },
                                { scale: spark.scale },
                            ],
                            backgroundColor: [
                                COLORS.sparkBright,
                                COLORS.sparkYellow,
                                COLORS.sparkOrange,
                                COLORS.sparkBright,
                                COLORS.sparkYellow,
                                COLORS.sparkRed,
                            ][i],
                        },
                    ]}
                    pointerEvents="none"
                />
            ))}
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        height: STACK_HEIGHT + 60,
        width: SCREEN_WIDTH,
    },
    coreGlow: {
        position: 'absolute',
        width: 180,
        height: STACK_HEIGHT + 80,
        borderRadius: 90,
    },
    shockwave: {
        position: 'absolute',
        width: 160,
        height: 160,
        borderRadius: 80,
        borderWidth: 2,
    },
    plasmaSpine: {
        position: 'absolute',
        width: 2,
        borderRadius: 1,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.9,
        shadowRadius: 12,
    },
    warningStreak: {
        position: 'absolute',
        width: 4,
        height: 40,
        backgroundColor: COLORS.warningStreak,
        borderRadius: 2,
    },
    cellStack: {
        alignItems: 'center',
    },
    spark: {
        position: 'absolute',
        width: 4,
        height: 4,
        borderRadius: 2,
    },
    screenPulseOverlay: {
        ...StyleSheet.absoluteFillObject,
    },
});
