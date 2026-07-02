import { create } from 'zustand';
import { TimerConfig, TimerStatus, DEFAULT_CONFIG } from '../types';

// Constants
const TICK_INTERVAL = 100; // ms - tick 10x/sec for smooth UI
const DRIFT_THRESHOLD = 0.1; // seconds - threshold for drift correction

interface TimerState {
    pausedPhase: TimerStatus | null;
    status: TimerStatus;
    currentRound: number;
    timeRemaining: number;
    config: TimerConfig;
    activePresetName: string;

    // Timestamp tracking for drift correction
    _lastTickTime: number | null;
    _intervalId: ReturnType<typeof setInterval> | null;

    // Actions
    setConfig: (config: TimerConfig, presetName?: string) => void;
    start: () => void;
    pause: () => void;
    resume: () => void;
    reset: () => void;
    skipRound: () => void;
    skipToRest: () => void;
    tick: () => void;
    correctDrift: (elapsedMs: number) => void;

    // internal
    _transitionToRound: () => void;
    _transitionToRest: () => void;
    _transitionToFinished: () => void;
}

export const useTimerStore = create<TimerState>((set, get) => ({
    status: 'idle',
    currentRound: 1,
    timeRemaining: DEFAULT_CONFIG.roundDuration,
    config: DEFAULT_CONFIG,
    activePresetName: 'Boxing',
    _lastTickTime: null,
    _intervalId: null,
    pausedPhase: null,

    setConfig: (config, presetName) => {
        const state = get();
        if (state.status !== 'idle' && state.status !== 'finished') return;
        set({
            config,
            timeRemaining: config.warmupDuration > 0 ? config.warmupDuration : config.roundDuration,
            currentRound: 1,
            status: 'idle',
            activePresetName: presetName || 'Custom',
        });
    },

    start: () => {
        const { config } = get();
        const hasWarmup = config.warmupDuration > 0;
        set({
            status: hasWarmup ? 'warmup' : 'running',
            currentRound: 1,
            timeRemaining: hasWarmup ? config.warmupDuration : config.roundDuration,
            _lastTickTime: Date.now(),
        });
    },

    pause: () => {
        const { status } = get();
        if (status === 'idle' || status === 'finished') return;
        // Store the phase we are pausing so we can resume correctly
        set({ status: 'paused', pausedPhase: status, _lastTickTime: null });
    },

    resume: () => {
        const { status, pausedPhase } = get();
        if (status !== 'paused') return;
        // Restore the phase that was active before pause. If none recorded, default to 'running'.
        const nextStatus = pausedPhase ?? 'running';
        set({ status: nextStatus, pausedPhase: null, _lastTickTime: Date.now() });
    },

    reset: () => {
        const { config } = get();
        set({
            status: 'idle',
            currentRound: 1,
            timeRemaining: config.warmupDuration > 0 ? config.warmupDuration : config.roundDuration,
            _lastTickTime: null,
        });
    },

    skipRound: () => {
        const state = get();
        if (state.status === 'idle' || state.status === 'finished') return;
        if (state.status === 'rest' || state.status === 'warmup') {
            // Skip to next round start
            get()._transitionToRound();
        } else if (state.status === 'running') {
            if (state.currentRound >= state.config.totalRounds) {
                get()._transitionToFinished();
            } else {
                get()._transitionToRest();
            }
        }
    },

    skipToRest: () => {
        const state = get();
        if (state.status !== 'running') return;
        if (state.currentRound >= state.config.totalRounds) {
            get()._transitionToFinished();
        } else {
            get()._transitionToRest();
        }
    },

    tick: () => {
        const state = get();
        if (state.status === 'idle' || state.status === 'finished' || state.status === 'paused') return;

        const now = Date.now();
        const elapsed = state._lastTickTime ? (now - state._lastTickTime) / 1000 : 0;
        const newTime = Math.max(0, state.timeRemaining - elapsed);

        if (newTime <= 0) {
            // Time expired — transition
            if (state.status === 'warmup') {
                get()._transitionToRound();
            } else if (state.status === 'running') {
                if (state.currentRound >= state.config.totalRounds) {
                    get()._transitionToFinished();
                } else {
                    get()._transitionToRest();
                }
            } else if (state.status === 'rest') {
                get()._transitionToRound();
            }
        } else {
            set({ timeRemaining: newTime, _lastTickTime: now });
        }
    },

    correctDrift: (elapsedMs: number) => {
        const state = get();
        if (state.status === 'paused' || state.status === 'idle' || state.status === 'finished') return;
        const elapsedSec = elapsedMs / 1000;
        const newTime = Math.max(0, state.timeRemaining - elapsedSec);
        if (newTime <= 0) {
            // just force tick to handle transitions
            set({ timeRemaining: 0, _lastTickTime: Date.now() });
            get().tick();
        } else {
            set({ timeRemaining: newTime, _lastTickTime: Date.now() });
        }
    },

    _transitionToRound: () => {
        const state = get();
        const nextRound = state.status === 'warmup' ? 1 : Math.min(state.currentRound + 1, state.config.totalRounds);
        set({
            status: 'running',
            currentRound: state.status === 'warmup' ? 1 : nextRound,
            timeRemaining: state.config.roundDuration,
            _lastTickTime: Date.now(),
        });
    },

    _transitionToRest: () => {
        const state = get();
        set({
            status: 'rest',
            timeRemaining: state.config.restDuration,
            _lastTickTime: Date.now(),
        });
    },

    _transitionToFinished: () => {
        set({
            status: 'finished',
            timeRemaining: 0,
            _lastTickTime: null,
        });
    },
}));
