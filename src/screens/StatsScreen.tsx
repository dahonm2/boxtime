import React, { useEffect, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatCard } from '../components/StatCard';
import { useStatsStore } from '../stores/useStatsStore';
import { colors, fonts, spacing } from '../theme/theme';
import { formatDuration } from '../utils/formatTime';

// ─── Vertical LED Segment Chart Bar ─────────────────────────────────────────
interface LedChartBarProps {
    percentage: number;
    litColor: string;
}

const LedChartBar: React.FC<LedChartBarProps> = ({ percentage, litColor }) => {
    const SEGMENTS = 12;
    // Calculate how many segments should be lit (at least 1 if percentage > 0)
    const litCount = percentage > 0 ? Math.max(1, Math.round((percentage / 100) * SEGMENTS)) : 0;
    
    return (
        <View style={styles.verticalLedBar}>
            {Array.from({ length: SEGMENTS }).map((_, idx) => {
                const isLit = (SEGMENTS - 1 - idx) < litCount;
                return (
                    <View
                        key={`seg-${idx}`}
                        style={[
                            styles.verticalLedSegment,
                            isLit && {
                                backgroundColor: litColor,
                                shadowColor: litColor,
                                shadowOffset: { width: 0, height: 0 },
                                shadowOpacity: 0.8,
                                shadowRadius: 3,
                                elevation: 2,
                            },
                        ]}
                    />
                );
            })}
        </View>
    );
};

export const StatsScreen: React.FC = () => {
    const insets = useSafeAreaInsets();
    const { sessions, loadStats, loaded, getTotalSessions, getTotalTime, getWeeklyStats, getLongestStreak, getAverageSessionTime, getTotalRoundsCompleted, getMonthlyStats } = useStatsStore();

    useEffect(() => {
        if (!loaded) loadStats();
    }, [loaded, loadStats]);

    const totalSessions = getTotalSessions();
    const totalTime = getTotalTime();
    const weekly = getWeeklyStats();
    const longestStreak = getLongestStreak();
    const averageTime = getAverageSessionTime();
    const totalRounds = getTotalRoundsCompleted();
    const monthlyStats = getMonthlyStats();

    // Max value for chart scaling
    const maxDayTime = useMemo(() => {
        return Math.max(1, ...weekly.dayBreakdown.map((d) => d.time));
    }, [weekly]);

    const maxMonthSessions = useMemo(() => {
        return Math.max(1, ...monthlyStats.map((m) => m.sessions));
    }, [monthlyStats]);

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <Text style={styles.title}>LOG DEPOT</Text>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Summary Cards Grid */}
                <View style={styles.cardRow}>
                    <StatCard
                        label="TOTAL RUNS"
                        value={`${totalSessions}`}
                        color="#EF4444" // red
                    />
                    <StatCard
                        label="TOTAL ACCUM"
                        value={formatDuration(totalTime)}
                        color="#C59E5F" // gold/brass
                    />
                </View>

                <View style={styles.cardRow}>
                    <StatCard
                        label="THIS WEEK"
                        value={`${weekly.sessions}`}
                        color="#22C55E" // green
                    />
                    <StatCard
                        label="WEEK TIME"
                        value={formatDuration(weekly.totalTime)}
                        color="#3B82F6" // blue
                    />
                </View>

                <View style={styles.cardRow}>
                    <StatCard
                        label="RECORD STREAK"
                        value={`${longestStreak} DAYS`}
                        color="#F97316" // orange
                    />
                    <StatCard
                        label="AVG SPAN"
                        value={formatDuration(Math.round(averageTime))}
                        color="#C59E5F"
                    />
                </View>

                <View style={styles.cardRow}>
                    <StatCard
                        label="ROUNDS ACCUM"
                        value={`${totalRounds}`}
                        color="#EF4444"
                    />
                    <StatCard
                        label="ROUND AVG"
                        value={totalRounds > 0 ? formatDuration(Math.round(totalTime / totalRounds)) : "-"}
                        color="#22C55E"
                    />
                </View>

                {/* Monthly Chart Card */}
                <View style={styles.chartCard}>
                    {/* Corner Rivets */}
                    <View style={[styles.rivet, styles.rivetTL]}><View style={styles.rivetSlot} /></View>
                    <View style={[styles.rivet, styles.rivetTR]}><View style={styles.rivetSlot} /></View>
                    <View style={[styles.rivet, styles.rivetBL]}><View style={styles.rivetSlot} /></View>
                    <View style={[styles.rivet, styles.rivetBR]}><View style={styles.rivetSlot} /></View>

                    <Text style={styles.chartTitle}>MONTHLY FREQUENCY METERS</Text>
                    <View style={styles.chart}>
                        {monthlyStats.map((month, i) => {
                            const pct = maxMonthSessions > 0 ? (month.sessions / maxMonthSessions) * 100 : 0;
                            return (
                                <View key={i} style={styles.chartColumn}>
                                    <View style={styles.barContainer}>
                                        <LedChartBar
                                            percentage={pct}
                                            litColor={month.sessions > 0 ? '#EF4444' : '#C59E5F'}
                                        />
                                    </View>
                                    <Text style={[
                                        styles.dayLabel,
                                        { color: month.sessions > 0 ? '#F4F1EA' : '#4B4D56' }
                                    ]}>
                                        {month.month.toUpperCase()}
                                    </Text>
                                </View>
                            );
                        })}
                    </View>
                </View>

                {/* Weekly Chart Card */}
                <View style={styles.chartCard}>
                    {/* Corner Rivets */}
                    <View style={[styles.rivet, styles.rivetTL]}><View style={styles.rivetSlot} /></View>
                    <View style={[styles.rivet, styles.rivetTR]}><View style={styles.rivetSlot} /></View>
                    <View style={[styles.rivet, styles.rivetBL]}><View style={styles.rivetSlot} /></View>
                    <View style={[styles.rivet, styles.rivetBR]}><View style={styles.rivetSlot} /></View>

                    <Text style={styles.chartTitle}>WEEKLY INTENSITY METERS</Text>
                    <View style={styles.chart}>
                        {weekly.dayBreakdown.map((day, i) => {
                            const pct = maxDayTime > 0 ? (day.time / maxDayTime) * 100 : 0;
                            return (
                                <View key={i} style={styles.chartColumn}>
                                    <View style={styles.barContainer}>
                                        <LedChartBar
                                            percentage={pct}
                                            litColor={day.time > 0 ? '#EF4444' : '#C59E5F'}
                                        />
                                    </View>
                                    <Text style={[
                                        styles.dayLabel,
                                        { color: day.time > 0 ? '#F4F1EA' : '#4B4D56' }
                                    ]}>
                                        {day.day.toUpperCase()}
                                    </Text>
                                </View>
                            );
                        })}
                    </View>
                </View>

                {/* Recent Telemetry Log Card */}
                <View style={styles.recentCard}>
                    {/* Corner Rivets */}
                    <View style={[styles.rivet, styles.rivetTL]}><View style={styles.rivetSlot} /></View>
                    <View style={[styles.rivet, styles.rivetTR]}><View style={styles.rivetSlot} /></View>
                    <View style={[styles.rivet, styles.rivetBL]}><View style={styles.rivetSlot} /></View>
                    <View style={[styles.rivet, styles.rivetBR]}><View style={styles.rivetSlot} /></View>

                    <Text style={styles.chartTitle}>TELEMETRY READOUTS</Text>
                    {sessions.length === 0 ? (
                        <Text style={styles.emptyText}>NO DATA LOGGED. INITIATE TIMER.</Text>
                    ) : (
                        sessions.slice(-5).reverse().map((session) => (
                            <View key={session.id} style={styles.sessionRow}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.sessionPreset}>
                                        {session.presetName.toUpperCase()}
                                    </Text>
                                    <Text style={styles.sessionDate}>
                                        {new Date(session.date).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric',
                                        }).toUpperCase()} @ {new Date(session.date).toLocaleTimeString('en-US', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: false,
                                        })}
                                    </Text>
                                </View>
                                <View style={styles.sessionRight}>
                                    <Text style={styles.sessionRounds}>
                                        {session.roundsCompleted}/{session.totalRounds} RDS
                                    </Text>
                                    <Text style={styles.sessionDuration}>
                                        {formatDuration(session.totalDuration)}
                                    </Text>
                                </View>
                            </View>
                        ))
                    )}
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderBottomWidth: 2,
        borderBottomColor: '#1E1F22',
        marginBottom: spacing.xs,
    },
    title: {
        ...fonts.heading,
        color: colors.text,
    },
    scrollContent: {
        padding: spacing.lg,
        gap: spacing.lg,
        paddingBottom: spacing.xxl,
    },
    cardRow: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    chartCard: {
        backgroundColor: '#121316',
        borderRadius: 8,
        padding: spacing.lg,
        borderWidth: 2,
        borderColor: '#C59E5F',
        gap: spacing.md,
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 5,
        elevation: 5,
    },
    chartTitle: {
        fontFamily: 'monospace',
        fontSize: 10,
        fontWeight: 'bold',
        color: '#C59E5F',
        letterSpacing: 1,
        textAlign: 'center',
    },
    chart: {
        flexDirection: 'row',
        height: 120,
        alignItems: 'flex-end',
        gap: spacing.sm,
    },
    chartColumn: {
        flex: 1,
        alignItems: 'center',
        gap: spacing.xs,
    },
    barContainer: {
        flex: 1,
        width: '100%',
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    verticalLedBar: {
        flex: 1,
        width: '100%',
        gap: 2,
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    verticalLedSegment: {
        width: '80%',
        height: 6,
        backgroundColor: '#050608',
        borderRadius: 1,
    },
    dayLabel: {
        fontFamily: 'monospace',
        fontSize: 9,
        fontWeight: 'bold',
        marginTop: 4,
    },
    recentCard: {
        backgroundColor: '#121316',
        borderRadius: 8,
        padding: spacing.lg,
        borderWidth: 2,
        borderColor: '#C59E5F',
        gap: spacing.md,
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 5,
        elevation: 5,
    },
    emptyText: {
        fontFamily: 'monospace',
        fontSize: 11,
        color: '#A1A1AA',
        textAlign: 'center',
        paddingVertical: spacing.lg,
    },
    sessionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: '#1D1E22',
    },
    sessionPreset: {
        fontFamily: 'monospace',
        fontSize: 12,
        fontWeight: 'bold',
        color: '#F4F1EA',
    },
    sessionDate: {
        fontFamily: 'monospace',
        fontSize: 9,
        color: '#A1A1AA',
        marginTop: 2,
    },
    sessionRight: {
        alignItems: 'flex-end',
    },
    sessionRounds: {
        fontFamily: 'monospace',
        fontSize: 12,
        fontWeight: 'bold',
        color: '#EF4444',
    },
    sessionDuration: {
        fontFamily: 'monospace',
        fontSize: 10,
        color: '#A1A1AA',
        marginTop: 2,
    },
    // Rivets
    rivet: {
        position: 'absolute',
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#5C5E66',
        borderWidth: 0.5,
        borderColor: '#38393F',
        alignItems: 'center',
        justifyContent: 'center',
    },
    rivetSlot: {
        width: 3,
        height: 0.5,
        backgroundColor: '#26272B',
        transform: [{ rotate: '-45deg' }],
    },
    rivetTL: { top: 4, left: 4 },
    rivetTR: { top: 4, right: 4 },
    rivetBL: { bottom: 4, left: 4 },
    rivetBR: { bottom: 4, right: 4 },
});
