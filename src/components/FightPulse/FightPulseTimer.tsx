/**
 * FightPulseTimer.tsx — The complete Fight Pulse timer experience
 *
 * This is the main container that composes all Fight Pulse sub-components:
 * - HUDBackground (sci-fi grid + atmosphere)
 * - EnergyCoreStack (the central energy column)
 * - HUDOverlay (data readouts + HUD elements)
 * - RoundTransitionOverlay (dramatic state transitions)
 *
 * It also handles the gesture interactions:
 * - Tap to pause/resume/start
 * - Long press to reset
 * - Swipe left/right to skip rounds
 * - Vertical drag on core to scrub time (visual feedback only)
 */

import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet, Pressable, Dimensions } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';

import { HUDBackground } from './HUDBackground';
import { EnergyCoreStack } from './EnergyCoreStack';
import { HUDOverlay } from './HUDOverlay';
import { RoundTransitionOverlay } from './RoundTransitionOverlay';
import { COLORS } from './EnergyCoreConfig';
import { TimerStatus } from '../../types';
import { HapticService } from '../../services/HapticService';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface FightPulseTimerProps {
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

export const FightPulseTimer: React.FC<FightPulseTimerProps> = ({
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
    // ─── Derived values ──────────────────────────────────────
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

    const isRunning = status === 'running';
    const isCritical = isRunning && timeRemaining <= 10 && timeRemaining > 0;

    // ─── Gesture handlers ────────────────────────────────────
    // Tap to toggle play/pause
    const handleTap = useCallback(() => {
        HapticService.buttonPress();
        if (status === 'idle' || status === 'finished') {
            onStart();
        } else if (status === 'paused') {
            onResume();
        } else {
            onPause();
        }
    }, [status, onStart, onPause, onResume]);

    // Long press to reset
    const longPressGesture = Gesture.LongPress()
        .minDuration(600)
        .onEnd(() => {
            HapticService.finished();
            onReset();
        })
        .runOnJS(true);

    // Swipe to skip/reset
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

    // Compose gestures — simultaneous for swipe + long press
    const composedGesture = Gesture.Race(longPressGesture, swipeGesture);

    return (
        <GestureDetector gesture={composedGesture}>
            <Pressable
                style={styles.container}
                onPress={handleTap}
            >
                {/* Layer 1: Sci-fi background */}
                <HUDBackground
                    status={status}
                    isCritical={isCritical}
                />

                {/* Layer 2: Energy core (center) */}
                <View style={styles.coreContainer}>
                    <EnergyCoreStack
                        progress={progress}
                        status={status}
                        timeRemaining={timeRemaining}
                        totalTime={totalTime}
                        currentRound={currentRound}
                        totalRounds={totalRounds}
                    />
                </View>

                {/* Layer 3: HUD data overlay */}
                <HUDOverlay
                    status={status}
                    currentRound={currentRound}
                    totalRounds={totalRounds}
                    timeRemaining={timeRemaining}
                    totalTime={totalTime}
                    progress={progress}
                    activePresetName={activePresetName}
                />

                {/* Layer 4: Transition effects */}
                <RoundTransitionOverlay
                    status={status}
                    currentRound={currentRound}
                    totalRounds={totalRounds}
                />
            </Pressable>
        </GestureDetector>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.hudBackground,
    },
    coreContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
