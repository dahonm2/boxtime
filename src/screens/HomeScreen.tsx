import React from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IntervalTimer } from '../components/IntervalTimer';
import { INTERVAL_COLORS } from '../components/IntervalTimer/IntervalTimerConfig';
import { useTimer } from '../hooks/useTimer';

export const HomeScreen: React.FC = () => {
    const insets = useSafeAreaInsets();
    const {
        status, currentRound, timeRemaining, config, activePresetName,
        start, pause, resume, reset, skipRound,
    } = useTimer();

    return (
        <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
            <StatusBar barStyle="light-content" backgroundColor={INTERVAL_COLORS.background} />

            <IntervalTimer
                status={status}
                currentRound={currentRound}
                totalRounds={config.totalRounds}
                timeRemaining={timeRemaining}
                config={{
                    roundDuration: config.roundDuration,
                    restDuration: config.restDuration,
                    warmupDuration: config.warmupDuration,
                }}
                activePresetName={activePresetName}
                onStart={start}
                onPause={pause}
                onResume={resume}
                onReset={reset}
                onSkipRound={skipRound}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: INTERVAL_COLORS.background,
    },
});
