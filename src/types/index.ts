export type TimerStatus = 'idle' | 'warmup' | 'running' | 'rest' | 'paused' | 'finished';

export interface TimerConfig {
    totalRounds: number;
    roundDuration: number; // seconds
    restDuration: number;  // seconds
    warmupDuration: number; // seconds
    warningTime: number;   // seconds before round end
}

export interface Preset {
    id: string;
    name: string;
    icon: string;
    color: string;
    config: TimerConfig;
    isCustom: boolean;
}

export interface SessionRecord {
    id: string;
    date: string; // ISO string
    presetName: string;
    roundsCompleted: number;
    totalRounds: number;
    totalDuration: number; // seconds
    presetType: 'built-in' | 'custom';
    averageRoundTime?: number;
    totalRestTime?: number;
}

export interface WeeklyStats {
    sessions: number;
    totalTime: number; // seconds
    dayBreakdown: { day: string; time: number }[];
}

export const DEFAULT_CONFIG: TimerConfig = {
    totalRounds: 3,
    roundDuration: 180,
    restDuration: 60,
    warmupDuration: 10,
    warningTime: 10,
};

export const BUILT_IN_PRESETS: Preset[] = [
    {
        id: 'boxing',
        name: 'Boxing',
        icon: 'fitness',
        color: '#852934', // Oxblood Red
        config: { totalRounds: 3, roundDuration: 180, restDuration: 60, warmupDuration: 10, warningTime: 10 },
        isCustom: false,
    },
    {
        id: 'mma',
        name: 'MMA',
        icon: 'flash',
        color: '#C59E5F', // Antique Brass
        config: { totalRounds: 5, roundDuration: 300, restDuration: 60, warmupDuration: 10, warningTime: 10 },
        isCustom: false,
    },
    {
        id: 'hiit',
        name: 'HIIT',
        icon: 'flame',
        color: '#D49D4F', // Warm Gold / Amber
        config: { totalRounds: 8, roundDuration: 30, restDuration: 10, warmupDuration: 5, warningTime: 5 },
        isCustom: false,
    },
    {
        id: 'pro-boxing',
        name: 'Pro Boxing',
        icon: 'trophy',
        color: '#6B7F9C', // Muted Heritage Slate Blue
        config: { totalRounds: 12, roundDuration: 180, restDuration: 60, warmupDuration: 10, warningTime: 10 },
        isCustom: false,
    },
];
