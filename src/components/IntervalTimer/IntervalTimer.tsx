/**
 * IntervalTimer.tsx — Premium Boxing Interval Timer
 */

import React, { useMemo, useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { TimerHeader } from './TimerHeader';
import { TimerControls } from './TimerControls';
import { RetroScoreboard } from './RetroScoreboard';
import {
    INTERVAL_COLORS,
    RING_SIZE,
    ANIM,
    getPhaseColor,
    getPhaseGlow,
    getPhaseSurface,
} from './IntervalTimerConfig';
import { TimerStatus } from '../../types';

interface IntervalTimerProps {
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

export const IntervalTimer: React.FC<IntervalTimerProps> = ({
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
    const isActive = status === 'running' || status === 'rest' || status === 'warmup';
    const isWarning = status === 'running' && timeRemaining <= 10 && timeRemaining > 0;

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

    const phaseColor = getPhaseColor(status);
    const phaseGlow = getPhaseGlow(status);

    const phaseScale = useRef(new Animated.Value(1)).current;
    const prevStatus = useRef(status);

    useEffect(() => {
        if (prevStatus.current !== status && status !== 'paused') {
            Animated.sequence([
                Animated.timing(phaseScale, {
                    toValue: 0.93,
                    duration: ANIM.scalePhaseChange * 0.3,
                    easing: Easing.in(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(phaseScale, {
                    toValue: 1,
                    duration: ANIM.scalePhaseChange * 0.7,
                    easing: Easing.out(Easing.back(1.5)),
                    useNativeDriver: true,
                }),
            ]).start();
            prevStatus.current = status;
        }
    }, [status]);

    return (
        <View style={styles.container}>
            {/* Header */}
            <TimerHeader presetName={activePresetName} />

            {/* Scoreboard — fills all remaining space */}
            <Animated.View style={[styles.scoreboardWrapper, { transform: [{ scale: phaseScale }] }]}>
                <RetroScoreboard
                    status={status}
                    currentRound={currentRound}
                    totalRounds={totalRounds}
                    timeRemaining={timeRemaining}
                    progress={progress}
                    isActive={isActive}
                    isWarning={isWarning}
                    phaseColor={isWarning ? INTERVAL_COLORS.warning : phaseColor}
                    phaseGlow={isWarning ? INTERVAL_COLORS.warningGlow : phaseGlow}
                />
            </Animated.View>

            {/* Controls — sits flush at bottom */}
            <TimerControls
                status={status}
                onStart={onStart}
                onPause={onPause}
                onResume={onResume}
                onReset={onReset}
                onSkipRound={onSkipRound}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: INTERVAL_COLORS.background,
    },
    scoreboardWrapper: {
        flex: 1,
        alignSelf: 'stretch',
    },
});