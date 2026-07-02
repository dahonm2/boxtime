import React, { useEffect, useRef } from 'react';
import { StyleSheet, Animated, Easing, View, Text } from 'react-native';
import { colors, fonts } from '../theme/theme';
import { formatTime } from '../utils/formatTime';

interface TimerDisplayProps {
    timeRemaining: number;
    isPulsing?: boolean;
    status?: string;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
    timeRemaining,
    isPulsing = false,
    status = 'idle',
}) => {
    const scale = useRef(new Animated.Value(1)).current;
    const glowOpacity = useRef(new Animated.Value(0)).current;
    const glowScale = useRef(new Animated.Value(1)).current;
    const digitShift = useRef(new Animated.Value(0)).current;
    const prevSec = useRef(Math.ceil(timeRemaining));
    const warningPulse = useRef(new Animated.Value(1)).current;
    const warningLoop = useRef<Animated.CompositeAnimation | null>(null);

    // Warning pulse loop for last 10 seconds
    useEffect(() => {
        const isWarning = isPulsing && timeRemaining <= 10 && timeRemaining > 0;
        if (isWarning) {
            warningLoop.current = Animated.loop(
                Animated.sequence([
                    Animated.timing(warningPulse, { toValue: 1.04, duration: 400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                    Animated.timing(warningPulse, { toValue: 1, duration: 400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                ])
            );
            warningLoop.current.start();
            Animated.loop(
                Animated.sequence([
                    Animated.timing(glowOpacity, { toValue: 0.9, duration: 400, useNativeDriver: true }),
                    Animated.timing(glowOpacity, { toValue: 0.3, duration: 400, useNativeDriver: true }),
                ])
            ).start();
        } else {
            warningLoop.current?.stop();
            Animated.timing(warningPulse, { toValue: 1, duration: 200, useNativeDriver: true }).start();
            Animated.timing(glowOpacity, { toValue: 0, duration: 300, useNativeDriver: true }).start();
        }
    }, [timeRemaining <= 10, isPulsing]);

    // Digit flip on each second tick
    useEffect(() => {
        const currentSec = Math.ceil(timeRemaining);
        if (currentSec !== prevSec.current) {
            Animated.sequence([
                Animated.timing(digitShift, { toValue: -8, duration: 60, easing: Easing.in(Easing.ease), useNativeDriver: true }),
                Animated.timing(scale, { toValue: 0.94, duration: 60, useNativeDriver: true }),
                Animated.parallel([
                    Animated.timing(digitShift, { toValue: 0, duration: 120, easing: Easing.out(Easing.back(2)), useNativeDriver: true }),
                    Animated.timing(scale, { toValue: 1, duration: 120, easing: Easing.out(Easing.back(1.5)), useNativeDriver: true }),
                ]),
            ]).start();

            Animated.sequence([
                Animated.timing(glowScale, { toValue: 1.3, duration: 80, useNativeDriver: true }),
                Animated.timing(glowScale, { toValue: 1, duration: 250, easing: Easing.out(Easing.ease), useNativeDriver: true }),
            ]).start();
        }
        prevSec.current = currentSec;
    }, [timeRemaining]);

    const isWarningPhase = isPulsing && timeRemaining <= 10 && timeRemaining > 0;
    const timerColor = isWarningPhase ? colors.warning : colors.text;
    const glowColor = isWarningPhase ? 'rgba(255, 214, 10, 0.6)' : 'rgba(255,255,255,0.08)';

    const displayTime = formatTime(Math.ceil(timeRemaining));
    const [mins, secs] = displayTime.split(':');

    return (
        <View style={styles.wrapper}>
            <Animated.View
                style={[
                    styles.glowBlob,
                    {
                        backgroundColor: glowColor,
                        opacity: glowOpacity,
                        transform: [{ scale: glowScale }],
                    },
                ]}
            />
            <Animated.View
                style={{
                    transform: [
                        { scale: Animated.multiply(scale, warningPulse) },
                        { translateY: digitShift },
                    ],
                    alignItems: 'center',
                }}
            >
                <View style={styles.timeRow}>
                    <View style={styles.digitBlock}>
                        <Text style={[styles.digits, { color: timerColor }]} allowFontScaling={false}>
                            {mins}
                        </Text>
                    </View>
                    <Text style={[styles.colon, { color: timerColor }]}>:</Text>
                    <View style={styles.digitBlock}>
                        <Text style={[styles.digits, { color: timerColor }]} allowFontScaling={false}>
                            {secs}
                        </Text>
                    </View>
                </View>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    glowBlob: {
        position: 'absolute',
        width: 220,
        height: 120,
        borderRadius: 60,
        alignSelf: 'center',
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    digitBlock: {
        minWidth: 80,
        alignItems: 'center',
    },
    digits: {
        fontSize: 86,
        fontWeight: '100',
        letterSpacing: -2,
        fontVariant: ['tabular-nums'],
        fontFamily: 'monospace',
    },
    colon: {
        fontSize: 72,
        fontWeight: '100',
        marginBottom: 8,
    },
});
