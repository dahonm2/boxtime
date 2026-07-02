/**
 * GiantTimerDisplay.tsx — Bold, centered, floating environmental typography
 *
 * Designed with a heavy sport-night broadcast look:
 * - Direct, massive floating numbers in space
 * - Custom explode/shatter particles on every second change
 * - Motion blur trail duplicates
 * - Slam haptic shocks
 */

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { StyleSheet, Animated, Easing } from 'react-native';
import { G, Text, Circle } from 'react-native-svg';
import { COLORS, VANISHING_POINT } from './FightTunnelConfig';
import { formatTime } from '../../utils/formatTime';

const AnimatedText = Animated.createAnimatedComponent(Text);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface GiantTimerDisplayProps {
    timeRemaining: number;
    status: 'idle' | 'warmup' | 'running' | 'rest' | 'paused' | 'finished';
    isWarning: boolean;
    isCritical: boolean;
    isPaused: boolean;
}

export const GiantTimerDisplay: React.FC<GiantTimerDisplayProps> = React.memo(({
    timeRemaining,
    status,
    isWarning,
    isCritical,
    isPaused,
}) => {
    const isFinished = status === 'finished';
    const isIdle = status === 'idle';

    const secLeft = Math.ceil(timeRemaining);
    const displayTime = formatTime(secLeft);

    // ─── Animations ──────────────────────────────────────────
    const scale = useRef(new Animated.Value(1)).current;
    const blurOpacity = useRef(new Animated.Value(0)).current;

    // Fragment explosion particles
    const particles = useRef(
        Array.from({ length: 10 }, () => ({
            opacity: new Animated.Value(0),
            translateX: new Animated.Value(0),
            translateY: new Animated.Value(0),
            scale: new Animated.Value(1),
        }))
    ).current;

    const [prevSec, setPrevSec] = useState(secLeft);

    // ─── Trigger slam & explode animation on each second tick ───
    useEffect(() => {
        if (secLeft !== prevSec && !isPaused && !isIdle && !isFinished) {
            // 1. Slam Text: scale compress and spring back
            scale.setValue(1.4);
            Animated.spring(scale, {
                toValue: 1,
                friction: 5,
                tension: 40,
                useNativeDriver: true,
            }).start();

            // 2. Motion blur trail: flash copy fade-out
            blurOpacity.setValue(0.7);
            Animated.timing(blurOpacity, {
                toValue: 0,
                duration: 250,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }).start();

            // 3. Eject explosion particles from the center
            triggerTickExplosion();
        }
        setPrevSec(secLeft);
    }, [secLeft, prevSec, isPaused, isIdle, isFinished]);

    const triggerTickExplosion = () => {
        particles.forEach((p, i) => {
            const angle = (Math.PI * 2 * i) / particles.length + (Math.random() - 0.5) * 0.3;
            const dist = 60 + Math.random() * 80;
            const dx = Math.cos(angle) * dist;
            const dy = Math.sin(angle) * dist;

            p.opacity.setValue(1);
            p.scale.setValue(1 + Math.random() * 0.5);
            p.translateX.setValue(VANISHING_POINT.x);
            p.translateY.setValue(VANISHING_POINT.y);

            Animated.parallel([
                Animated.timing(p.opacity, {
                    toValue: 0,
                    duration: 350 + Math.random() * 100,
                    useNativeDriver: true,
                }),
                Animated.timing(p.translateX, {
                    toValue: VANISHING_POINT.x + dx,
                    duration: 350,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(p.translateY, {
                    toValue: VANISHING_POINT.y + dy,
                    duration: 350,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(p.scale, {
                    toValue: 0,
                    duration: 380,
                    useNativeDriver: true,
                }),
            ]).start();
        });
    };

    // ─── Colors based on phase ───────────────────────────────
    const colorTheme = useMemo(() => {
        if (isCritical) return COLORS.portalStrokeCritical;
        if (isWarning) return COLORS.portalStrokeWarning;
        if (status === 'rest') return COLORS.portalStrokeRest;
        return '#FFFFFF';
    }, [isCritical, isWarning, status]);

    // FontSize matches state
    const fontSize = isCritical ? 96 : 80;

    return (
        <G>
            {/* Exploding Fragment particles */}
            {particles.map((p, i) => (
                <AnimatedCircle
                    key={`p-${i}`}
                    cx={0}
                    cy={0}
                    r={2.5}
                    fill={colorTheme}
                    opacity={p.opacity}
                    transform={[
                        { translateX: p.translateX },
                        { translateY: p.translateY },
                        { scale: p.scale },
                    ]}
                />
            ))}

            {!isIdle && !isFinished && (
                <G>
                    {/* Motion Blur Trail 1 */}
                    <AnimatedText
                        x={VANISHING_POINT.x}
                        y={VANISHING_POINT.y + 25}
                        fill={colorTheme}
                        fontSize={fontSize}
                        fontWeight="900"
                        letterSpacing={-2}
                        textAnchor="middle"
                        opacity={blurOpacity.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, 0.4]
                        })}
                        transform={[{ scale: 1.15 }]}
                    >
                        {displayTime}
                    </AnimatedText>

                    {/* Motion Blur Trail 2 (larger scale outline) */}
                    <AnimatedText
                        x={VANISHING_POINT.x}
                        y={VANISHING_POINT.y + 25}
                        fill="none"
                        stroke={colorTheme}
                        strokeWidth={1}
                        fontSize={fontSize}
                        fontWeight="900"
                        letterSpacing={-2}
                        textAnchor="middle"
                        opacity={blurOpacity.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, 0.25]
                        })}
                        transform={[{ scale: 1.3 }]}
                    >
                        {displayTime}
                    </AnimatedText>

                    {/* Primary Foreground Timer Text */}
                    <AnimatedText
                        x={VANISHING_POINT.x}
                        y={VANISHING_POINT.y + 25}
                        fill={colorTheme}
                        fontSize={fontSize}
                        fontWeight="900"
                        letterSpacing={-2}
                        textAnchor="middle"
                        transform={[{ scale }]}
                    >
                        {displayTime}
                    </AnimatedText>
                </G>
            )}
        </G>
    );
});
