import { useEffect, useRef, useCallback } from 'react';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useTimerStore } from '../stores/useTimerStore';
import { useStatsStore } from '../stores/useStatsStore';
import { useAppState } from './useAppState';
import { AudioService } from '../services/AudioService';
import { HapticService } from '../services/HapticService';
import { TimerStatus } from '../types';

const KEEP_AWAKE_TAG = 'boxing-timer-active';

const TICK_INTERVAL = 100; // ms — tick 10x/sec for smooth UI

export function useTimer() {
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const prevStatusRef = useRef<TimerStatus>('idle');
    const prevTimeRef = useRef<number>(0);
    // Removed pausedPhaseRef – resume logic now handled in store

    const {
        status, currentRound, timeRemaining, config, activePresetName,
        start, pause, resume, reset, skipRound, skipToRest, tick, correctDrift, setConfig,
    } = useTimerStore();


    // Handle phase transitions — play audio/haptics/voice and track session data
    useEffect(() => {
        const prev = prevStatusRef.current;
        if (prev !== status) {
            if (status === 'warmup') {
                AudioService.playBell();
                AudioService.announceWarmup();
                HapticService.roundStart();
            } else if (status === 'running' && (prev === 'warmup' || prev === 'rest' || prev === 'idle')) {
                AudioService.playBell();
                const store = useTimerStore.getState();
                AudioService.announceFight(store.currentRound, store.config.totalRounds);
                HapticService.roundStart();
            } else if (status === 'rest') {
                AudioService.playBell();
                AudioService.announceRest();
                HapticService.warning();
            } else if (status === 'finished') {
                AudioService.playBell();
                AudioService.announceFinished();
                HapticService.finished();
                // Record session with detailed metrics
                const store = useTimerStore.getState();
                const totalDuration = store.config.totalRounds * store.config.roundDuration +
                    (store.config.totalRounds - 1) * store.config.restDuration;
                const averageRoundTime = store.currentRound > 0 ?
                    (totalDuration - (store.currentRound - 1) * store.config.restDuration) / store.currentRound : 0;
                const totalRestTime = store.currentRound > 1 ?
                    (store.currentRound - 1) * store.config.restDuration : 0;

                useStatsStore.getState().addSession({
                    id: Date.now().toString(),
                    date: new Date().toISOString(),
                    presetName: store.activePresetName,
                    roundsCompleted: store.currentRound,
                    totalRounds: store.config.totalRounds,
                    totalDuration,
                    presetType: store.activePresetName === 'Custom' ? 'custom' : 'built-in',
                    averageRoundTime,
                    totalRestTime,
                });
            }
            prevStatusRef.current = status;
        }
    }, [status]);
    useEffect(() => {
        if (status === 'running') {
            const prevTime = prevTimeRef.current;
            const warningThreshold = config.warningTime;
            if (prevTime > warningThreshold && timeRemaining <= warningThreshold && timeRemaining > 0) {
                AudioService.playWarning();
                AudioService.announceWarningTime();
                HapticService.warning();
            }
        }
        prevTimeRef.current = timeRemaining;
    }, [timeRemaining, status, config.warningTime]);

    // Timer interval
    useEffect(() => {
        if (status === 'running' || status === 'rest' || status === 'warmup') {
            intervalRef.current = setInterval(() => {
                tick();
            }, TICK_INTERVAL);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [status, tick]);

    // Keep screen on while timer is active
    useEffect(() => {
        const isTimerActive = status === 'running' || status === 'rest' || status === 'warmup';
        if (isTimerActive) {
            activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
        } else {
            Promise.resolve(deactivateKeepAwake(KEEP_AWAKE_TAG)).catch(() => {});
        }
        return () => {
            Promise.resolve(deactivateKeepAwake(KEEP_AWAKE_TAG)).catch(() => {});
        };
    }, [status]);

    // Background/foreground handling
    useAppState(
        useCallback(() => {
            // Going to background — auto-pause
            if (status === 'running' || status === 'rest' || status === 'warmup') {
                pause();
            }
        }, [status, pause]),
        useCallback((elapsedMs: number) => {
            // Returning from background — drift already handled by pause
            // User will manually resume
        }, [])
    );



    return {
        status,
        currentRound,
        timeRemaining,
        config,
        activePresetName,
        start,
        pause,
        resume,
        reset,
        skipRound,
        skipToRest,
        setConfig,
    };
}
