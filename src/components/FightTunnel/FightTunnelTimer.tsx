/**
 * FightTunnelTimer.tsx — The complete THE FIGHT TUNNEL cinematic container
 *
 * Details:
 * - Suspended atmospheric tunnel environment.
 * - Staggered scaling Octagons (TunnelPortals) looping continuously.
 * - Speed streaks rushing past.
 * - Giant floating typography + tick explosions.
 * - Central metallic ring bell scaling closer.
 * - Gestures to play/pause/reset/skip.
 */

import React, { useEffect, useRef, useMemo } from 'react';
import { StyleSheet, View, Dimensions, Pressable, Animated, Easing } from 'react-native';
import Svg, { G, Circle } from 'react-native-svg';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';

import { TunnelPortal } from './TunnelPortal';
import { TunnelStreaks } from './TunnelStreaks';
import { GiantTimerDisplay } from './GiantTimerDisplay';
import { CombatBell } from './CombatBell';
import {
    TUNNEL_SIZE,
    COLORS,
    getTunnelLoopDuration,
    VANISHING_POINT,
} from './FightTunnelConfig';
import { TimerStatus } from '../../types';
import { HapticService } from '../../services/HapticService';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface FightTunnelTimerProps {
    status: TimerStatus;
    currentRound: number;
    totalRounds: number;
    timeRemaining: number;
    config: {
        roundDuration: number;
        restDuration: number;
        warmupDuration: number;
    };
    activePresetName: string;
    onStart: () => void;
    onPause: () => void;
    onResume: () => void;
    onReset: () => void;
    onSkipRound: () => void;
}

export const FightTunnelTimer: React.FC<FightTunnelTimerProps> = ({
    status,
    currentRound,
    totalRounds,
    timeRemaining,
    config,
    activePresetName,
    onStart,
    onPause,
    onResume,
    onReset,
    onSkipRound,
}) => {
    // ─── Phase Indicators ────────────────────────────────────
    const isRunning = status === 'running';
    const isRest = status === 'rest';
    const isPaused = status === 'paused';
    const isIdle = status === 'idle';
    const isFinished = status === 'finished';
    const isWarning = isRunning && timeRemaining <= 30 && timeRemaining > 0;
    const isCritical = isRunning && timeRemaining <= 10 && timeRemaining > 0;
    const isFinalCountdown = isRunning && timeRemaining <= 3 && timeRemaining > 0;

    // ─── Continuous Tunnel Motion loop ───────────────────────
    // A single animated value (0 to 1) that loops
    const motionProgress = useRef(new Animated.Value(0)).current;

    // Trigger tunnel travel velocity loop
    useEffect(() => {
        let animation: Animated.CompositeAnimation | null = null;

        const startLoop = () => {
            motionProgress.setValue(0);
            const duration = getTunnelLoopDuration(status, timeRemaining, isPaused || isIdle || isFinished);
            
            animation = Animated.timing(motionProgress, {
                toValue: 1,
                duration: duration,
                easing: Easing.linear,
                useNativeDriver: true,
            });

            animation.start(({ finished }) => {
                if (finished && !isPaused && !isIdle && !isFinished) {
                    startLoop();
                }
            });
        };

        startLoop();

        return () => animation?.stop();
    }, [status, timeRemaining, isPaused, isIdle, isFinished]);

    // ─── Create Staggered Portals ────────────────────────────
    // 4 concentric portals staggered along the scale range (0 to 4)
    // Scale ranges from 0.05 (infinite distance) to 3.5 (passes screen edges)
    const portals = useMemo(() => {
        return Array.from({ length: 4 }, (_, index) => {
            const scale = motionProgress.interpolate({
                inputRange: [0, 1],
                // Each portal starts offset so they follow one another
                outputRange: [
                    Math.pow(1.9, index),
                    Math.pow(1.9, index + 1),
                ],
            });

            // Fade in as it starts at center, full opacity, fade out as it exits screen
            const opacity = scale.interpolate({
                inputRange: [1, 1.3, 2.8, 3.5],
                outputRange: [0, 0.7, 0.7, 0],
                extrapolate: 'clamp',
            });

            return { scale, opacity, id: index };
        });
    }, [motionProgress]);

    // ─── Theme Colors ────────────────────────────────────────
    const themeColors = useMemo(() => {
        if (isCritical) {
            return {
                portal: COLORS.portalStrokeCritical,
                glow: COLORS.portalGlowCritical,
                streak: COLORS.streakCritical,
            };
        }
        if (isWarning) {
            return {
                portal: COLORS.portalStrokeWarning,
                glow: COLORS.portalGlowWarning,
                streak: COLORS.streakWarning,
            };
        }
        if (isRest) {
            return {
                portal: COLORS.portalStrokeRest,
                glow: COLORS.portalGlowRest,
                streak: COLORS.streakRest,
            };
        }
        return {
            portal: COLORS.portalStrokeActive,
            glow: COLORS.portalGlowActive,
            streak: COLORS.streakActive,
        };
    }, [isCritical, isWarning, isRest]);

    // ─── Camera shake during warning ─────────────────────────
    const cameraTranslateX = useRef(new Animated.Value(0)).current;
    const cameraTranslateY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        let shake: Animated.CompositeAnimation | null = null;
        if (isWarning && !isPaused) {
            const factor = isCritical ? 6 : 2; // heavier shake in final 10s
            shake = Animated.loop(
                Animated.sequence([
                    Animated.timing(cameraTranslateX, {
                        toValue: (Math.random() - 0.5) * factor,
                        duration: 50,
                        useNativeDriver: true,
                    }),
                    Animated.timing(cameraTranslateY, {
                        toValue: (Math.random() - 0.5) * factor,
                        duration: 50,
                        useNativeDriver: true,
                    }),
                ])
            );
            shake.start();
        } else {
            cameraTranslateX.setValue(0);
            cameraTranslateY.setValue(0);
        }
        return () => shake?.stop();
    }, [isWarning, isCritical, isPaused]);

    // ─── Full-screen transitions (bell flashes) ──────────────
    const transitionFlash = useRef(new Animated.Value(0)).current;
    const prevStatusRef = useRef(status);

    useEffect(() => {
        const prev = prevStatusRef.current;
        if (
            (status === 'running' && (prev === 'rest' || prev === 'warmup' || prev === 'idle')) ||
            (status === 'rest' && prev === 'running') ||
            (status === 'finished')
        ) {
            // Slam flash
            transitionFlash.setValue(1);
            Animated.timing(transitionFlash, {
                toValue: 0,
                duration: 500,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }).start();
        }
        prevStatusRef.current = status;
    }, [status]);

    // ─── Tap and gesture handling ────────────────────────────
    const handleTap = () => {
        HapticService.buttonPress();
        if (isIdle || isFinished) {
            onStart();
        } else if (isPaused) {
            onResume();
        } else {
            onPause();
        }
    };

    const swipeGesture = Gesture.Pan()
        .activeOffsetX([-40, 40])
        .onEnd((e) => {
            if (e.translationX < -80) {
                HapticService.buttonPress();
                onSkipRound();
            } else if (e.translationX > 80) {
                HapticService.buttonPress();
                onReset();
            }
        })
        .runOnJS(true);

    const longPressGesture = Gesture.LongPress()
        .minDuration(600)
        .onEnd(() => {
            HapticService.finished();
            onReset();
        })
        .runOnJS(true);

    const composedGesture = Gesture.Race(longPressGesture, swipeGesture);

    return (
        <GestureDetector gesture={composedGesture}>
            <Pressable style={styles.container} onPress={handleTap}>
                {/* Simulated forward flight camera */}
                <Animated.View
                    style={[
                        styles.tunnelContainer,
                        {
                            transform: [
                                { translateX: cameraTranslateX },
                                { translateY: cameraTranslateY },
                            ],
                        },
                    ]}
                >
                    <Svg width={TUNNEL_SIZE} height={TUNNEL_SIZE} viewBox="0 0 360 360">
                        {/* 1. Velocity Streaks */}
                        {!isIdle && !isFinished && !isPaused && (
                            <TunnelStreaks
                                animatedProgress={motionProgress}
                                color={themeColors.streak}
                                opacity={isWarning ? 0.9 : 0.6}
                            />
                        )}

                        {/* 2. Concentric Portal frames */}
                        {!isIdle && !isFinished && portals.map((p) => (
                            <TunnelPortal
                                key={p.id}
                                animatedScale={p.scale}
                                strokeColor={themeColors.portal}
                                glowColor={themeColors.glow}
                                opacity={p.opacity}
                            />
                        ))}

                        {/* 3. The Boxing Bell (Grows from center) */}
                        <CombatBell
                            timeRemaining={timeRemaining}
                            status={status}
                            isCritical={isCritical}
                            isFinalCountdown={isFinalCountdown}
                        />

                        {/* 4. Giant Centered Typography Display */}
                        <GiantTimerDisplay
                            timeRemaining={timeRemaining}
                            status={status}
                            isWarning={isWarning}
                            isCritical={isCritical}
                            isPaused={isPaused}
                        />

                        {/* 5. Transitional Flash Screen */}
                        <AnimatedCircle
                            cx={VANISHING_POINT.x}
                            cy={VANISHING_POINT.y}
                            r={240}
                            fill="#FFFFFF"
                            opacity={transitionFlash}
                        />
                    </Svg>
                </Animated.View>
            </Pressable>
        </GestureDetector>
    );
};

// Animated elements
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tunnelContainer: {
        width: TUNNEL_SIZE,
        height: TUNNEL_SIZE,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
