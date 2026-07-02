/**
 * CircularProgress.tsx — Animated SVG circular progress ring
 *
 * Features:
 * - Smooth animated progress arc that decreases as time counts down
 * - Outer glow ring for depth
 * - Background track ring
 * - Phase-aware color transitions
 * - Tick marks around the circumference
 */

import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Circle, G, Line } from 'react-native-svg';
import {
    RING_SIZE,
    RING_STROKE_WIDTH,
    RING_GLOW_STROKE_WIDTH,
    RING_TRACK_STROKE_WIDTH,
    INTERVAL_COLORS,
} from './IntervalTimerConfig';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CircularProgressProps {
    progress: number; // 0 to 1
    color: string;
    glowColor: string;
    size?: number;
}

export const CircularProgress: React.FC<CircularProgressProps> = React.memo(({
    progress,
    color,
    glowColor,
    size = RING_SIZE,
}) => {
    const strokeWidth = RING_STROKE_WIDTH;
    const radius = (size - RING_GLOW_STROKE_WIDTH) / 2;
    const circumference = 2 * Math.PI * radius;
    const center = size / 2;

    const animatedOffset = useRef(new Animated.Value(
        circumference * (1 - Math.min(1, Math.max(0, progress)))
    )).current;

    useEffect(() => {
        const targetOffset = circumference * (1 - Math.min(1, Math.max(0, progress)));
        Animated.timing(animatedOffset, {
            toValue: targetOffset,
            duration: 120,
            easing: Easing.linear,
            useNativeDriver: true,
        }).start();
    }, [progress, circumference]);

    // Generate tick marks around the ring (60 ticks like a clock)
    const tickMarks = useMemo(() => {
        const ticks: React.ReactElement[] = [];
        const tickCount = 60;
        const innerRadius = radius - strokeWidth / 2 - 6;
        const outerRadius = radius - strokeWidth / 2 - 2;

        for (let i = 0; i < tickCount; i++) {
            const angle = (i / tickCount) * 2 * Math.PI - Math.PI / 2;
            const isMajor = i % 5 === 0;
            const tickInner = isMajor ? innerRadius - 4 : innerRadius;

            ticks.push(
                <Line
                    key={`tick-${i}`}
                    x1={center + tickInner * Math.cos(angle)}
                    y1={center + tickInner * Math.sin(angle)}
                    x2={center + outerRadius * Math.cos(angle)}
                    y2={center + outerRadius * Math.sin(angle)}
                    stroke={INTERVAL_COLORS.textTertiary}
                    strokeWidth={isMajor ? 1.5 : 0.5}
                    opacity={isMajor ? 0.4 : 0.15}
                />
            );
        }
        return ticks;
    }, [center, radius, strokeWidth]);

    return (
        <View style={[styles.container, { width: size, height: size }]}>
            <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
                {/* Background Track */}
                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={INTERVAL_COLORS.ringTrack}
                    strokeWidth={RING_TRACK_STROKE_WIDTH}
                    fill="transparent"
                />

                {/* Track border (very subtle) */}
                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={INTERVAL_COLORS.ringTrackBorder}
                    strokeWidth={RING_TRACK_STROKE_WIDTH + 1}
                    fill="transparent"
                    opacity={0.3}
                />

                {/* Glow ring (wider, more transparent) */}
                <AnimatedCircle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={glowColor}
                    strokeWidth={RING_GLOW_STROKE_WIDTH}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={animatedOffset}
                    strokeLinecap="round"
                    opacity={0.5}
                />

                {/* Main progress ring */}
                <AnimatedCircle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={color}
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={animatedOffset}
                    strokeLinecap="round"
                />
            </Svg>

            {/* Tick marks overlay (not rotated) */}
            <View style={[StyleSheet.absoluteFill]}>
                <Svg width={size} height={size}>
                    <G>{tickMarks}</G>
                </Svg>
            </View>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
    },
});
