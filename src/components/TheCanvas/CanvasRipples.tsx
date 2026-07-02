/**
 * CanvasRipples.tsx — Stomp ripples expanding on the canvas floor
 *
 * Each second change (tick) triggers a stomp ripple at the center or near the center
 * that expands outward, reinforcing the physical weight of the fighters.
 */

import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { G, Circle } from 'react-native-svg';
import { COLORS } from './TheCanvasConfig';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CanvasRipplesProps {
    timeRemaining: number;
    status: string;
    isPaused: boolean;
}

export const CanvasRipples: React.FC<CanvasRipplesProps> = React.memo(({
    timeRemaining,
    status,
    isPaused,
}) => {
    const isRunning = status === 'running';
    const rippleRadius = useRef(new Animated.Value(15)).current;
    const rippleOpacity = useRef(new Animated.Value(0)).current;

    const secLeft = Math.ceil(timeRemaining);
    const prevSec = useRef(secLeft);

    useEffect(() => {
        if (secLeft !== prevSec.current && isRunning && !isPaused) {
            // Trigger ripple stomp animation
            rippleRadius.setValue(10);
            rippleOpacity.setValue(0.65);

            Animated.parallel([
                Animated.timing(rippleRadius, {
                    toValue: 220,
                    duration: 750,
                    easing: Easing.out(Easing.quad),
                    useNativeDriver: true,
                }),
                Animated.timing(rippleOpacity, {
                    toValue: 0,
                    duration: 700,
                    useNativeDriver: true,
                }),
            ]).start();
        }
        prevSec.current = secLeft;
    }, [secLeft, isRunning, isPaused]);

    if (!isRunning) return null;

    return (
        <G>
            <AnimatedCircle
                cx={180}
                cy={180}
                r={rippleRadius}
                fill="none"
                stroke={COLORS.textDark}
                strokeWidth={1.5}
                opacity={rippleOpacity}
            />
        </G>
    );
});
