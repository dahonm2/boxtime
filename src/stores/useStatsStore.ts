import { create } from 'zustand';
import { SessionRecord, WeeklyStats } from '../types';
import { saveData, loadData, KEYS } from '../services/StorageService';
import { getDayAbbrev } from '../utils/formatTime';

interface StatsState {
    sessions: SessionRecord[];
    loaded: boolean;
    loadStats: () => Promise<void>;
    addSession: (session: SessionRecord) => Promise<void>;
    getTotalSessions: () => number;
    getTotalTime: () => number;
    getWeeklyStats: () => WeeklyStats;
    getLongestStreak: () => number;
    getAverageSessionTime: () => number;
    getTotalRoundsCompleted: () => number;
    getMonthlyStats: () => { month: string; sessions: number; time: number }[];
}

export const useStatsStore = create<StatsState>((set, get) => ({
    sessions: [],
    loaded: false,

    loadStats: async () => {
        const saved = await loadData<SessionRecord[]>(KEYS.STATS, []);
        set({ sessions: saved, loaded: true });
    },

    addSession: async (session) => {
        const updated = [...get().sessions, session];
        set({ sessions: updated });
        await saveData(KEYS.STATS, updated);
    },

    getTotalSessions: () => get().sessions.length,

    getTotalTime: () => get().sessions.reduce((acc, s) => acc + s.totalDuration, 0),

    getWeeklyStats: () => {
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const thisWeek = get().sessions.filter((s) => new Date(s.date) >= weekAgo);

        // Build day breakdown
        const dayMap = new Map<string, number>();
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        days.forEach((d) => dayMap.set(d, 0));

        thisWeek.forEach((s) => {
            const day = getDayAbbrev(new Date(s.date));
            dayMap.set(day, (dayMap.get(day) || 0) + s.totalDuration);
        });

        // Reorder starting from today's day
        const todayIdx = now.getDay();
        const orderedDays: { day: string; time: number }[] = [];
        for (let i = 6; i >= 0; i--) {
            const idx = (todayIdx - i + 7) % 7;
            const day = days[idx];
            orderedDays.push({ day, time: dayMap.get(day) || 0 });
        }

        return {
            sessions: thisWeek.length,
            totalTime: thisWeek.reduce((acc, s) => acc + s.totalDuration, 0),
            dayBreakdown: orderedDays,
        };
    },

    getLongestStreak: () => {
        const sessions = get().sessions;
        if (sessions.length === 0) return 0;

        const sortedSessions = [...sessions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        let maxStreak = 0;
        let currentStreak = 1;

        for (let i = 1; i < sortedSessions.length; i++) {
            const prevDate = new Date(sortedSessions[i - 1].date);
            const currDate = new Date(sortedSessions[i].date);
            const dayDiff = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));

            if (dayDiff <= 1) {
                currentStreak++;
            } else {
                maxStreak = Math.max(maxStreak, currentStreak);
                currentStreak = dayDiff === 1 ? 2 : 1;
            }
        }

        return Math.max(maxStreak, currentStreak);
    },

    getAverageSessionTime: () => {
        const sessions = get().sessions;
        if (sessions.length === 0) return 0;
        return get().getTotalTime() / sessions.length;
    },

    getTotalRoundsCompleted: () => {
        return get().sessions.reduce((acc, s) => acc + (s.roundsCompleted || 0), 0);
    },

    getMonthlyStats: () => {
        const now = new Date();
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthMap = new Map<string, { sessions: number; time: number }>();

        // Initialize last 6 months
        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${date.getFullYear()}-${date.getMonth()}`;
            monthMap.set(key, { sessions: 0, time: 0 });
        }

        get().sessions.forEach((s) => {
            const sessionDate = new Date(s.date);
            const monthKey = `${sessionDate.getFullYear()}-${sessionDate.getMonth()}`;
            if (monthMap.has(monthKey)) {
                const current = monthMap.get(monthKey)!;
                monthMap.set(monthKey, {
                    sessions: current.sessions + 1,
                    time: current.time + s.totalDuration,
                });
            }
        });

        return Array.from(monthMap.entries()).map(([key, data]) => {
            const [year, month] = key.split('-');
            return {
                month: monthNames[parseInt(month)],
                sessions: data.sessions,
                time: data.time,
            };
        });
    },
}));
