/**
 * CountdownDisplay.tsx — Large, bold countdown timer digits
 *
 * Features:
 * - Huge MM:SS or HH:MM:SS display
 * - Digit flip micro-animation on each second change
 * - Warning pulse animation in final 10 seconds
 * - Phase-aware color transitions
 * - Monospace tabular digits for stable layout
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { INTERVAL_COLORS, ANIM } from './IntervalTimerConfig';
import { formatTime } from '../../utils/formatTime';

interface CountdownDisplayProps {
    timeRemaining: number;
    phaseColor: string;
    isActive: boolean; // running, rest, or warmup
    isWarning: boolean; // final 10 seconds
}

export const CountdownDisplay: React.FC<CountdownDisplayProps> = React.memo(({
    timeRemaining,
    phaseColor,
    isActive,
    isWarning,
}) => {
    const scale = useRef(new Animated.Value(1)).current;
    const translateY = useRef(new Animated.Value(0)).current;
    const warningScale = useRef(new Animated.Value(1)).current;
    const glowOpacity = useRef(new Animated.Value(0)).current;
    const warningLoopRef = useRef<Animated.CompositeAnimation | null>(null);

    const secLeft = Math.ceil(timeRemaining);
    const prevSec = useRef(secLeft);

    // Digit flip animation on each second tick
    useEffect(() => {
        if (secLeft !== prevSec.current && isActive) {
            Animated.sequence([
                Animated.parallel([
                    Animated.timing(translateY, {
                        toValue: -6,
                        duration: 50,
                        easing: Easing.in(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(scale, {
                        toValue: 0.96,
                        duration: 50,
                        useNativeDriver: true,
                    }),
                ]),
                Animated.parallel([
                    Animated.timing(translateY, {
                        toValue: 0,
                        duration: 150,
                        easing: Easing.out(Easing.back(1.5)),
                        useNativeDriver: true,
                    }),
                    Animated.timing(scale, {
                        toValue: 1,
                        duration: 150,
                        easing: Easing.out(Easing.back(1.2)),
                        useNativeDriver: true,
                    }),
                ]),
            ]).start();
        }
        prevSec.current = secLeft;
    }, [secLeft, isActive]);

    // Warning pulse animation in final 10 seconds
    useEffect(() => {
        if (isWarning) {
            warningLoopRef.current = Animated.loop(
                Animated.sequence([
                    Animated.timing(warningScale, {
                        toValue: 1.03,
                        duration: ANIM.warningPulse,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(warningScale, {
                        toValue: 1,
                        duration: ANIM.warningPulse,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                ])
            );
            warningLoopRef.current.start();

            Animated.loop(
                Animated.sequence([
                    Animated.timing(glowOpacity, {
                        toValue: 0.8,
                        duration: ANIM.warningPulse,
                        useNativeDriver: true,
                    }),
                    Animated.timing(glowOpacity, {
                        toValue: 0.2,
                        duration: ANIM.warningPulse,
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        } else {
            warningLoopRef.current?.stop();
            Animated.timing(warningScale, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true,
            }).start();
            Animated.timing(glowOpacity, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }).start();
        }

        return () => {
            warningLoopRef.current?.stop();
        };
    }, [isWarning]);

    const displayColor = isWarning ? INTERVAL_COLORS.warning : phaseColor;
    const displayTime = formatTime(secLeft);
    const [mins, secs] = displayTime.split(':');

    // Determine if we need HH:MM:SS format
    const hours = Math.floor(secLeft / 3600);
    const showHours = hours > 0;
    const displayMins = showHours
        ? Math.floor((secLeft % 3600) / 60).toString().padStart(2, '0')
        : mins;
    const displaySecs = showHours
        ? Math.floor(secLeft % 60).toString().padStart(2, '0')
        : secs;
    const displayHours = hours.toString().padStart(2, '0');

    return (
        <View style={styles.container}>
            {/* Glow backdrop */}
            <Animated.View
                style={[
                    styles.glowBackdrop,
                    {
                        backgroundColor: isWarning
                            ? INTERVAL_COLORS.warningGlow
                            : 'transparent',
                        opacity: glowOpacity,
                    },
                ]}
            />

            <Animated.View
                style={{
                    transform: [
                        { scale: Animated.multiply(scale, warningScale) },
                        { translateY },
                    ],
                    alignItems: 'center',
                }}
            >
                <View style={styles.timeRow}>
                    {showHours && (
                        <>
                            <Text
                                style={[styles.digit, { color: displayColor }]}
                                allowFontScaling={false}
                            >
                                {displayHours}
                            </Text>
                            <Text style={[styles.separator, { color: displayColor }]}>:</Text>
                        </>
                    )}
                    <Text
                        style={[styles.digit, { color: displayColor }]}
                        allowFontScaling={false}
                    >
                        {displayMins}
                    </Text>
                    <Text style={[styles.separator, { color: displayColor }]}>:</Text>
                    <Text
                        style={[styles.digit, { color: displayColor }]}
                        allowFontScaling={false}
                    >
                        {displaySecs}
                    </Text>
                </View>
            </Animated.View>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    glowBackdrop: {
        position: 'absolute',
        width: 240,
        height: 100,
        borderRadius: 50,
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    digit: {
        fontSize: 78,
        fontWeight: '200',
        fontFamily: 'monospace',
        fontVariant: ['tabular-nums'],
        letterSpacing: -1,
        includeFontPadding: false,
    },
    separator: {
        fontSize: 64,
        fontWeight: '200',
        fontFamily: 'monospace',
        marginHorizontal: 2,
        marginBottom: 6,
        includeFontPadding: false,
    },
});
