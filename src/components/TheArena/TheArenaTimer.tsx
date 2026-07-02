/**
 * TheArenaTimer.tsx — The complete THE ARENA cinematic timer
 *
 * Implements the "battlefield collapse" concept:
 * - Suspended rectangular arena of 9 tiles
 * - Lasers ropes
 * - Architectural holographic indicators
 * - Sudden Death shaking/zooming/strobes
 * - Detonating collapse events in final 3 seconds
 */

import React, { useMemo, useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Dimensions, Pressable, Animated } from 'react-native';
import Svg, { G } from 'react-native-svg';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';

import { ArenaTile } from './ArenaTile';
import { LaserRopes } from './LaserRopes';
import { HolographicTypography } from './HolographicTypography';
import { ArenaEffects } from './ArenaEffects';
import {
    ARENA_SIZE,
    COLLAPSE_ORDER,
    TILE_RENDER_ORDER,
    COLORS,
} from './TheArenaConfig';
import { TimerStatus } from '../../types';
import { HapticService } from '../../services/HapticService';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface TheArenaTimerProps {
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

export const TheArenaTimer: React.FC<TheArenaTimerProps> = ({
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
    const isCritical = isRunning && timeRemaining <= 15 && timeRemaining > 0;
    const isFinalCountdown = isRunning && timeRemaining <= 3 && timeRemaining > 0;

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

    // ─── Collapse logic: Map progress / seconds left to tiles ───
    const [lastDetonatedTile, setLastDetonatedTile] = useState<number>(-1);
    const collapsedTiles = useMemo(() => {
        const collapsed = Array(9).fill(false);
        if (isIdle || isFinished || isWarmup) return collapsed;

        // If resting, rebuild the arena
        if (isRest) return collapsed;

        // Remaining seconds
        const secLeft = Math.ceil(timeRemaining);

        // Final 3 seconds: collapse specific sectors
        if (isFinalCountdown) {
            if (secLeft <= 3) collapsed[0] = collapsed[1] = collapsed[3] = true; // Left side collapses
            if (secLeft <= 2) collapsed[2] = collapsed[5] = true; // Right side detonates
            if (secLeft <= 1) {
                // Nearly disappears, only center (4) remains
                collapsed[0] = collapsed[1] = collapsed[2] = collapsed[3] = collapsed[5] = collapsed[6] = collapsed[7] = collapsed[8] = true;
            }
            return collapsed;
        }

        // Standard round collapse: collapse 8 outer tiles one by one based on progress
        // Total outer tiles to collapse = 8
        const activeCount = Math.max(0, Math.ceil(progress * 8));
        const toCollapseCount = 8 - activeCount;

        for (let i = 0; i < toCollapseCount; i++) {
            const tileToCollapse = COLLAPSE_ORDER[i];
            collapsed[tileToCollapse] = true;
        }

        return collapsed;
    }, [progress, isFinalCountdown, timeRemaining, isRest, isIdle, isFinished, isWarmup]);

    // Keep track of the last collapsed tile to trigger spark emissions
    const prevCollapsedRef = useRef<boolean[]>(Array(9).fill(false));
    useEffect(() => {
        collapsedTiles.forEach((val, idx) => {
            if (val && !prevCollapsedRef.current[idx]) {
                setLastDetonatedTile(idx);
                // Trigger collapse haptic
                HapticService.warning();
            }
        });
        prevCollapsedRef.current = [...collapsedTiles];
    }, [collapsedTiles]);

    // ─── Camera Zoom & Arena Shaking ─────────────────────────
    const cameraScale = useRef(new Animated.Value(1)).current;
    const cameraTranslateX = useRef(new Animated.Value(0)).current;
    const cameraTranslateY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Zoom in during critical last 15s
        Animated.spring(cameraScale, {
            toValue: isCritical ? 1.15 : 1,
            friction: 7,
            useNativeDriver: true,
        }).start();

        // Shaking loop
        let shakeLoop: Animated.CompositeAnimation | null = null;
        if (isCritical && !isPaused) {
            shakeLoop = Animated.loop(
                Animated.sequence([
                    Animated.timing(cameraTranslateX, {
                        toValue: (Math.random() - 0.5) * 4,
                        duration: 60,
                        useNativeDriver: true,
                    }),
                    Animated.timing(cameraTranslateY, {
                        toValue: (Math.random() - 0.5) * 4,
                        duration: 60,
                        useNativeDriver: true,
                    }),
                ])
            );
            shakeLoop.start();
        } else {
            cameraTranslateX.setValue(0);
            cameraTranslateY.setValue(0);
        }

        return () => shakeLoop?.stop();
    }, [isCritical, isPaused]);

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
                {/* Suspended Arena Platform view */}
                <Animated.View
                    style={[
                        styles.cameraContainer,
                        {
                            transform: [
                                { scale: cameraScale },
                                { translateX: cameraTranslateX },
                                { translateY: cameraTranslateY },
                            ],
                        },
                    ]}
                >
                    <Svg width={ARENA_SIZE} height={ARENA_SIZE} viewBox="0 0 360 360">
                        {/* 1. Holographic Grid/Shadow backdrops */}
                        <HolographicTypography
                            timeRemaining={timeRemaining}
                            currentRound={currentRound}
                            status={status}
                            isCritical={isCritical}
                            isFinalCountdown={isFinalCountdown}
                        />

                        {/* 2. Tiles in Painter's rendering order (depth sorted) */}
                        {TILE_RENDER_ORDER.map((idx) => (
                            <ArenaTile
                                key={idx}
                                index={idx}
                                isCollapsed={collapsedTiles[idx]}
                                isRest={isRest}
                                isCritical={isCritical}
                                isDetonating={idx === lastDetonatedTile}
                                isPaused={isPaused}
                            />
                        ))}

                        {/* 3. Laser Ropes */}
                        <LaserRopes
                            collapsedTiles={collapsedTiles}
                            isRest={isRest}
                            isCritical={isCritical}
                        />

                        {/* 4. Overlay VFX (Bell flashes, detonations) */}
                        <ArenaEffects
                            status={status}
                            timeRemaining={timeRemaining}
                            isCritical={isCritical}
                            isFinalCountdown={isFinalCountdown}
                            lastDetonatedTile={lastDetonatedTile}
                        />
                    </Svg>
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
    cameraContainer: {
        width: ARENA_SIZE,
        height: ARENA_SIZE,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
