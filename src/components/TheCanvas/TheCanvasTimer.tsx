/**
 * TheCanvasTimer.tsx — The complete THE CANVAS boxing timer
 *
 * Details:
 * - Top-down ring floor perspective
 * - Accumulating signs of combat (dust, scrapes, sweat drops)
 * - Spotlight overlays pulsing on every tick
 * - mechanical flip display card overlaying the ring center
 * - Red lights in final 10 seconds
 * - Gestures to control
 */

import React, { useMemo, useEffect, useRef } from 'react';
import { StyleSheet, View, Dimensions, Pressable, Animated, Easing, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';

import { CanvasBackground } from './CanvasBackground';
import { CanvasRipples } from './CanvasRipples';
import { MechanicalFlipCard } from './MechanicalFlipCard';
import {
    CANVAS_SIZE,
    COLORS,
} from './TheCanvasConfig';
import { TimerStatus } from '../../types';
import { HapticService } from '../../services/HapticService';
import { formatTime } from '../../utils/formatTime';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface TheCanvasTimerProps {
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

export const TheCanvasTimer: React.FC<TheCanvasTimerProps> = ({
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
    // ─── Phase metrics ───────────────────────────────────────
    const isRunning = status === 'running';
    const isRest = status === 'rest';
    const isPaused = status === 'paused';
    const isIdle = status === 'idle';
    const isFinished = status === 'finished';
    const isWarmup = status === 'warmup';
    const isWarning = isRunning && timeRemaining <= 30 && timeRemaining > 0;
    const isCritical = isRunning && timeRemaining <= 10 && timeRemaining > 0;

    const totalTime = useMemo(() => {
        switch (status) {
            case 'warmup': return config.warmupDuration;
            case 'rest': return config.restDuration;
            default: return config.roundDuration;
        }
    }, [status, config]);

    const progress = useMemo(() => {
        if (totalTime === 0) return 0;
        return Math.max(0, Math.min(1, timeRemaining / totalTime));
    }, [timeRemaining, totalTime]);

    // ─── Spotlight pulse animation (Every tick) ─────────────
    const lightPulse = useRef(new Animated.Value(0.1)).current;
    const secLeft = Math.ceil(timeRemaining);
    const prevSec = useRef(secLeft);

    useEffect(() => {
        if (secLeft !== prevSec.current && isRunning && !isPaused) {
            // Flash spotlight
            lightPulse.setValue(0.4);
            Animated.timing(lightPulse, {
                toValue: 0.08,
                duration: 400,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }).start();
        }
        prevSec.current = secLeft;
    }, [secLeft, isRunning, isPaused]);

    // ─── Camera shake in final 10s ───────────────────────────
    const shakeX = useRef(new Animated.Value(0)).current;
    const shakeY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        let shakeLoop: Animated.CompositeAnimation | null = null;
        if (isCritical && !isPaused) {
            shakeLoop = Animated.loop(
                Animated.sequence([
                    Animated.timing(shakeX, {
                        toValue: (Math.random() - 0.5) * 3,
                        duration: 60,
                        useNativeDriver: true,
                    }),
                    Animated.timing(shakeY, {
                        toValue: (Math.random() - 0.5) * 3,
                        duration: 60,
                        useNativeDriver: true,
                    }),
                ])
            );
            shakeLoop.start();
        } else {
            shakeX.setValue(0);
            shakeY.setValue(0);
        }
        return () => shakeLoop?.stop();
    }, [isCritical, isPaused]);

    // ─── Flip display formatting ─────────────────────────────
    const displayTime = formatTime(secLeft);

    // ─── Gestures ────────────────────────────────────────────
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
                {/* Simulated overhead perspective view of the canvas floor */}
                <Animated.View
                    style={[
                        styles.canvasWrapper,
                        {
                            transform: [
                                { translateX: shakeX },
                                { translateY: shakeY },
                                { scale: isCritical ? 1.08 : 1 },
                            ],
                        },
                    ]}
                >
                    <Svg width={CANVAS_SIZE} height={CANVAS_SIZE} viewBox="0 0 360 360">
                        {/* Canvas Base layer, scuffs, spotlight pulses */}
                        <CanvasBackground
                            progress={progress}
                            status={status}
                            isWarning={isWarning}
                            isCritical={isCritical}
                            lightPulseOpacity={lightPulse}
                        />

                        {/* Ring Floor stomp ripples */}
                        <CanvasRipples
                            timeRemaining={timeRemaining}
                            status={status}
                            isPaused={isPaused}
                        />
                    </Svg>

                    {/* Mechanical Flip display card overlaid in the center of the ring */}
                    <View style={styles.flipOverlay}>
                        <MechanicalFlipCard
                            value={displayTime}
                            isCritical={isCritical}
                            isRest={isRest}
                        />
                    </View>

                    {/* Overhead indicators showing rounds */}
                    {!isIdle && !isFinished && (
                        <View style={styles.roundBanner}>
                            <Text style={[styles.roundText, isRest && styles.roundRestText]}>
                                {isRest ? 'REST' : isWarmup ? 'WARMUP' : `ROUND ${currentRound} / ${totalRounds}`}
                            </Text>
                        </View>
                    )}
                </Animated.View>
            </Pressable>
        </GestureDetector>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    canvasWrapper: {
        width: CANVAS_SIZE,
        height: CANVAS_SIZE,
        backgroundColor: COLORS.canvas,
        borderWidth: 8,
        borderColor: COLORS.border,
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
        // Heavy platform shadows
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.45,
        shadowRadius: 15,
        elevation: 10,
    },
    flipOverlay: {
        position: 'absolute',
        top: CANVAS_SIZE / 2 - 45, // half of card height (90)
        left: CANVAS_SIZE / 2 - 65, // half of card width (130)
    },
    roundBanner: {
        position: 'absolute',
        top: 25,
        alignSelf: 'center',
        backgroundColor: 'rgba(21, 23, 28, 0.85)',
        paddingHorizontal: 16,
        paddingVertical: 5,
        borderRadius: 4,
    },
    roundText: {
        color: '#ECEAE3',
        fontSize: 12,
        fontWeight: '900',
        letterSpacing: 2,
    },
    roundRestText: {
        color: '#5E5CE6',
    },
});
