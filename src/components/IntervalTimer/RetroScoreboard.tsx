/**
 * RetroScoreboard.tsx — A premium, vintage arena fight scoreboard timer
 * 
 * Features:
 * - individual mechanical flip-cards for the timer digits that flip on change
 * - Glowing vintage status light bulbs (WORK, REST, WARMUP, PAUSED)
 * - LED Light Bar progress indicator (analog level meter look)
 * - 7-segment style glowing digital round counter
 * - Metal rivet corner details and steel/brass casing texture
 */

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { INTERVAL_COLORS } from './IntervalTimerConfig';
import { formatTime } from '../../utils/formatTime';
import { TimerStatus } from '../../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Single Flip Card Sub-Component ─────────────────────────────────────────
interface SingleFlipCardProps {
    value: string;
    color: string;
}

export const SingleFlipCard: React.FC<SingleFlipCardProps> = React.memo(({ value, color }) => {
    const [currentVal, setCurrentVal] = useState(value);
    const [nextVal, setNextVal] = useState(value);
    const flipAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (value !== nextVal) {
            setNextVal(value);
            Animated.timing(flipAnim, {
                toValue: 1,
                duration: 120,
                easing: Easing.inOut(Easing.ease),
                useNativeDriver: true,
            }).start(() => {
                setCurrentVal(value);
                Animated.timing(flipAnim, {
                    toValue: 2,
                    duration: 120,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }).start(() => {
                    flipAnim.setValue(0);
                });
            });
        }
    }, [value, nextVal]);

    const rotateX = flipAnim.interpolate({
        inputRange: [0, 1, 2],
        outputRange: ['0deg', '90deg', '0deg'],
    });

    const CARD_WIDTH = 72;
    const CARD_HEIGHT = 108;

    return (
        <Animated.View
            style={[
                styles.cardContainer,
                {
                    width: CARD_WIDTH,
                    height: CARD_HEIGHT,
                    transform: [
                        { perspective: 200 },
                        { rotateX: rotateX },
                    ],
                },
            ]}
        >
            {/* Centered digit - no clipping, no Android/iOS baseline alignment differences */}
            <View style={styles.cardContent}>
                <Text style={[styles.digitText, { color, lineHeight: CARD_HEIGHT }]}>
                    {currentVal}
                </Text>
            </View>

            {/* Split seam line overlay to maintain the mechanical look */}
            <View style={[styles.seam, { top: CARD_HEIGHT / 2 - 0.75 }]} />
        </Animated.View>
    );
});

// ─── Glowing LED Bulb Sub-Component ──────────────────────────────────────────
interface LedBulbProps {
    label: string;
    active: boolean;
    color: string;
    glowColor: string;
    pulse?: boolean;
}

const LedBulb: React.FC<LedBulbProps> = React.memo(({ label, active, color, glowColor, pulse = false }) => {
    const pulseAnim = useRef(new Animated.Value(0.4)).current;

    useEffect(() => {
        let animation: Animated.CompositeAnimation | null = null;
        if (active && pulse) {
            animation = Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.0,
                        duration: 600,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 0.4,
                        duration: 600,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                ])
            );
            animation.start();
        } else {
            pulseAnim.setValue(1.0);
        }
        return () => animation?.stop();
    }, [active, pulse]);

    return (
        <View style={styles.bulbWrapper}>
            <Text style={[styles.bulbLabel, active && styles.activeBulbLabel]}>{label}</Text>
            <View style={styles.bulbSocket}>
                {/* Unlit bulb base */}
                <View style={styles.bulbBase} />

                {/* Glowing bulb */}
                {active && (
                    <Animated.View
                        style={[
                            styles.bulbCore,
                            {
                                backgroundColor: color,
                                opacity: pulseAnim,
                                shadowColor: glowColor,
                                shadowOffset: { width: 0, height: 0 },
                                shadowOpacity: 0.9,
                                shadowRadius: 10,
                                elevation: 8,
                            },
                        ]}
                    >
                        {/* Filament Highlight */}
                        <View style={styles.bulbFilament} />
                    </Animated.View>
                )}
            </View>
        </View>
    );
});

// ─── Main Retro Scoreboard Component ─────────────────────────────────────────
interface RetroScoreboardProps {
    status: TimerStatus;
    currentRound: number;
    totalRounds: number;
    timeRemaining: number;
    progress: number;
    isActive: boolean;
    isWarning: boolean;
    phaseColor: string;
    phaseGlow: string;
}

export const RetroScoreboard: React.FC<RetroScoreboardProps> = React.memo(({
    status,
    currentRound,
    totalRounds,
    timeRemaining,
    progress,
    isActive,
    isWarning,
    phaseColor,
    phaseGlow,
}) => {
    // Colon blinking animation
    const [colonVisible, setColonVisible] = useState(true);
    const secLeft = Math.ceil(timeRemaining);

    useEffect(() => {
        if (status === 'running' || status === 'rest' || status === 'warmup') {
            const interval = setInterval(() => {
                setColonVisible(v => !v);
            }, 500);
            return () => clearInterval(interval);
        } else {
            setColonVisible(true);
        }
    }, [status]);

    // Parse the current formatted time into digits
    const displayTime = formatTime(secLeft);
    const timeParts = useMemo(() => {
        const parts = displayTime.split(':');
        if (parts.length === 3) {
            // Hours : Minutes : Seconds
            return {
                hours: parts[0],
                minutes: parts[1],
                seconds: parts[2],
                hasHours: true,
            };
        }
        return {
            hours: '00',
            minutes: parts[0],
            seconds: parts[1],
            hasHours: false,
        };
    }, [displayTime]);

    // Warning pulse for the entire scoreboard border/glow in final 10 seconds
    const warningPulse = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        let warningAnim: Animated.CompositeAnimation | null = null;
        if (isWarning && status !== 'paused') {
            warningAnim = Animated.loop(
                Animated.sequence([
                    Animated.timing(warningPulse, {
                        toValue: 1,
                        duration: 400,
                        useNativeDriver: false, // color interpolation
                    }),
                    Animated.timing(warningPulse, {
                        toValue: 0,
                        duration: 400,
                        useNativeDriver: false,
                    }),
                ])
            );
            warningAnim.start();
        } else {
            warningPulse.setValue(0);
        }
        return () => warningAnim?.stop();
    }, [isWarning, status]);

    const interpolatedBorderColor = warningPulse.interpolate({
        inputRange: [0, 1],
        outputRange: [INTERVAL_COLORS.surfaceBorder, 'rgba(239, 68, 68, 0.8)'],
    });

    const BOARD_WIDTH = SCREEN_WIDTH;

    return (
        <Animated.View
            style={[
                styles.scoreboardContainer,
                {
                    width: BOARD_WIDTH,
                    flex: 1,
                    alignSelf: 'stretch',
                },
            ]}
        >
            {/* Vintage Metal Corner Rivets */}
            <View style={[styles.rivet, styles.rivetTL]}><View style={styles.rivetSlot} /></View>
            <View style={[styles.rivet, styles.rivetTR]}><View style={styles.rivetSlot} /></View>
            <View style={[styles.rivet, styles.rivetBL]}><View style={styles.rivetSlot} /></View>
            <View style={[styles.rivet, styles.rivetBR]}><View style={styles.rivetSlot} /></View>

            {/* Scoreboard Header */}
            <View style={styles.boardHeader}>
                <Text style={styles.headerTitle}>FIGHT NATION CHAMPIONSHIPS</Text>
            </View>

            {/* LED Status Bulbs Row */}
            <View style={styles.bulbsContainer}>
                <LedBulb
                    label="WARMUP"
                    active={status === 'warmup'}
                    color={INTERVAL_COLORS.warmup}
                    glowColor={INTERVAL_COLORS.warmupGlow}
                    pulse={true}
                />
                <LedBulb
                    label="WORK"
                    active={status === 'running'}
                    color={INTERVAL_COLORS.work}
                    glowColor={INTERVAL_COLORS.workGlow}
                    pulse={true}
                />
                <LedBulb
                    label="REST"
                    active={status === 'rest'}
                    color={INTERVAL_COLORS.rest}
                    glowColor={INTERVAL_COLORS.restGlow}
                    pulse={true}
                />
                <LedBulb
                    label="PAUSED"
                    active={status === 'paused'}
                    color={INTERVAL_COLORS.warmup}
                    glowColor={INTERVAL_COLORS.warmupGlow}
                    pulse={true}
                />
            </View>

            {/* Main Scoreboard Display area */}
            <View style={styles.mainDisplayPanel}>

                {/* Horizontal Level-Meter Progress Indicator (Analog LED bar style) */}
                <View style={styles.ledProgressBar}>
                    {Array.from({ length: 12 }).map((_, i) => {
                        const threshold = (i + 1) / 12;
                        const isLit = progress >= threshold;

                        // Segment colors
                        let segmentColor = '#151619';
                        let segmentGlow = 'transparent';
                        if (isLit) {
                            if (isWarning) {
                                segmentColor = INTERVAL_COLORS.warning;
                                segmentGlow = INTERVAL_COLORS.warningGlow;
                            } else {
                                segmentColor = phaseColor;
                                segmentGlow = phaseGlow;
                            }
                        }

                        return (
                            <View
                                key={`led-bar-${i}`}
                                style={[
                                    styles.ledSegment,
                                    isLit && {
                                        backgroundColor: segmentColor,
                                        shadowColor: segmentGlow,
                                        shadowOffset: { width: 0, height: 0 },
                                        shadowOpacity: 0.8,
                                        shadowRadius: 4,
                                        elevation: 3,
                                    },
                                ]}
                            />
                        );
                    })}
                </View>

                {/* Digit Flip Cards Row */}
                <View style={styles.digitsRow}>
                    {timeParts.hasHours && (
                        <>
                            <SingleFlipCard value={timeParts.hours[0]} color="#F4F1EA" />
                            <SingleFlipCard value={timeParts.hours[1]} color="#F4F1EA" />
                            <View style={styles.colonContainer}>
                                <Text style={[styles.colonText, { opacity: colonVisible ? 1 : 0.15 }]}>:</Text>
                            </View>
                        </>
                    )}
                    <SingleFlipCard value={timeParts.minutes[0]} color="#F4F1EA" />
                    <SingleFlipCard value={timeParts.minutes[1]} color="#F4F1EA" />

                    <View style={styles.colonContainer}>
                        <Text style={[styles.colonText, { opacity: colonVisible ? 1 : 0.15 }]}>:</Text>
                    </View>

                    <SingleFlipCard value={timeParts.seconds[0]} color="#F4F1EA" />
                    <SingleFlipCard value={timeParts.seconds[1]} color="#F4F1EA" />
                </View>

                {/* Sub-label indicators printed on the board */}
                <View style={styles.subLabelsRow}>
                    <Text style={styles.subLabelText}>MINUTES</Text>
                    <Text style={[styles.subLabelText, { marginRight: 15 }]}>SECONDS</Text>
                </View>
            </View>

            {/* Scoreboard Footer: 7-Segment style Round Count */}
            <View style={styles.boardFooter}>
                <View style={styles.roundLabelContainer}>
                    <Text style={styles.roundLabel}>ROUND</Text>
                </View>

                {/* 7-Segment red LED container */}
                <View style={styles.ledScreen}>
                    {/* Faint background unlit digits '88' */}
                    <Text style={styles.ledBackgroundText}>88</Text>

                    {/* Glowing active digits */}
                    <Text style={styles.ledForegroundText}>
                        {currentRound.toString().padStart(2, '0')}
                    </Text>
                </View>

                <View style={styles.roundOfTotalContainer}>
                    <Text style={styles.totalRoundsLabel}>OF</Text>
                    <View style={[styles.ledScreen, styles.ledScreenSmall]}>
                        <Text style={[styles.ledBackgroundText, styles.ledBackgroundTextSmall]}>88</Text>
                        <Text style={[styles.ledForegroundText, styles.ledForegroundTextSmall]}>
                            {totalRounds.toString().padStart(2, '0')}
                        </Text>
                    </View>
                </View>
            </View>
        </Animated.View>
    );
});

const styles = StyleSheet.create({
    scoreboardContainer: {
        backgroundColor: '#111215',
        borderRadius: 0,
        borderWidth: 0,
        padding: 16,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
        elevation: 12,
    },
    // Rivet Detail Styling
    rivet: {
        position: 'absolute',
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#5C5E66',
        borderWidth: 1,
        borderColor: '#38393F',
        alignItems: 'center',
        justifyContent: 'center',
    },
    rivetSlot: {
        width: 6,
        height: 1,
        backgroundColor: '#26272B',
        transform: [{ rotate: '45deg' }],
    },
    rivetTL: { top: 6, left: 6 },
    rivetTR: { top: 6, right: 6 },
    rivetBL: { bottom: 6, left: 6 },
    rivetBR: { bottom: 6, right: 6 },

    boardHeader: {
        marginBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#202126',
        width: '100%',
        paddingBottom: 6,
        alignItems: 'center',
    },
    headerTitle: {
        color: '#C59E5F', // Heritage Gold/Brass
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 2,
        fontFamily: 'monospace',
    },

    // Bulbs Styling
    bulbsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
        marginBottom: 14,
        paddingHorizontal: 8,
    },
    bulbWrapper: {
        alignItems: 'center',
        gap: 4,
    },
    bulbLabel: {
        fontSize: 8,
        color: '#52525B',
        fontWeight: 'bold',
        letterSpacing: 1,
        fontFamily: 'monospace',
    },
    activeBulbLabel: {
        color: '#FFFFFF',
    },
    bulbSocket: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: '#18191B',
        borderWidth: 2,
        borderColor: '#2D2E33',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    bulbBase: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#26272A',
    },
    bulbCore: {
        position: 'absolute',
        width: 14,
        height: 14,
        borderRadius: 7,
        alignItems: 'center',
        justifyContent: 'center',
    },
    bulbFilament: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        top: -1,
    },

    // Main Panel & Flip Digits Styling
    mainDisplayPanel: {
        backgroundColor: '#090A0C',
        borderRadius: 0,
        borderWidth: 0,
        paddingVertical: 20,
        paddingHorizontal: 10,
        width: '100%',
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    ledProgressBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '90%',
        marginBottom: 10,
        backgroundColor: '#050608',
        paddingVertical: 4,
        paddingHorizontal: 6,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: '#131418',
    },
    ledSegment: {
        width: 14,
        height: 6,
        backgroundColor: '#121316',
        borderRadius: 1,
    },
    digitsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    colonContainer: {
        width: 15,
        alignItems: 'center',
        justifyContent: 'center',
    },
    colonText: {
        fontSize: 56,
        fontWeight: '900',
        color: '#E25822',
        fontFamily: 'monospace',
        textAlign: 'center',
        textShadowColor: 'rgba(226, 88, 34, 0.6)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 6,
    },
    subLabelsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '80%',
        marginTop: 6,
    },
    subLabelText: {
        fontSize: 8,
        color: '#43444A',
        fontWeight: 'bold',
        letterSpacing: 1,
        fontFamily: 'monospace',
    },

    // Flip Card Layout Styling
    cardContainer: {
        backgroundColor: '#0F1012',
        borderRadius: 6,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#1A1C20',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.6,
        shadowRadius: 3,
        elevation: 3,
    },
    cardContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    digitText: {
        fontSize: 68,
        fontWeight: '900',
        fontFamily: 'monospace',
        textAlign: 'center',
        letterSpacing: -1,
        includeFontPadding: false,
        textAlignVertical: 'center',
    },
    seam: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 1.5,
        backgroundColor: '#000000',
        opacity: 0.9,
    },

    // Footer & 7-Segment Styling
    boardFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 8,
    },
    roundLabelContainer: {
        flexDirection: 'column',
    },
    roundLabel: {
        color: '#A1A1AA',
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 1.5,
        fontFamily: 'monospace',
    },
    roundOfTotalContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    totalRoundsLabel: {
        color: '#52525B',
        fontSize: 10,
        fontWeight: 'bold',
        fontFamily: 'monospace',
    },
    ledScreen: {
        backgroundColor: '#0A0000',
        paddingHorizontal: 4,
        paddingVertical: 4,
        borderRadius: 4,
        borderWidth: 1.5,
        borderColor: '#2A1818',
        position: 'relative',
        width: 66,
        height: 38,
        justifyContent: 'center',
        alignItems: 'center',
    },
    ledScreenSmall: {
        width: 50,
        height: 30,
        paddingHorizontal: 4,
        paddingVertical: 2,
    },
    ledBackgroundText: {
        fontSize: 26,
        fontWeight: 'bold',
        fontFamily: 'monospace',
        color: 'rgba(239, 68, 68, 0.05)',
        position: 'absolute',
        letterSpacing: 1,
        includeFontPadding: false,
    },
    ledBackgroundTextSmall: {
        fontSize: 20,
    },
    ledForegroundText: {
        fontSize: 26,
        fontWeight: 'bold',
        fontFamily: 'monospace',
        color: '#EF4444', // Classic retro red LED segment
        letterSpacing: 1,
        textShadowColor: 'rgba(239, 68, 68, 0.75)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 8,
        includeFontPadding: false,
    },
    ledForegroundTextSmall: {
        fontSize: 20,
        color: '#F97316', // Orange LED segment for total rounds
        textShadowColor: 'rgba(249, 115, 22, 0.75)',
        includeFontPadding: false,
    },
});