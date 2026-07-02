/**
 * ArenaTile.tsx — A single 3D isometric arena slab/tile
 *
 * Visual capabilities:
 * - Extruded 3D faces (Top, Front-Left, Front-Right)
 * - Grid texture on the top face
 * - Laser borders
 * - Shaking / vibrating effects
 * - Collapse physics (falls, tilts, fades)
 * - Detonation/spark particles upon collapse
 */

import React, { useEffect, useRef, useMemo } from 'react';
import { StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Polygon, Line, Path, Defs, LinearGradient, G } from 'react-native-svg';
import { TILE_SIZE, TILE_HEIGHT, COLORS, getTileGridPos } from './TheArenaConfig';

const AnimatedPolygon = Animated.createAnimatedComponent(Polygon);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedG = Animated.createAnimatedComponent(G);

interface ArenaTileProps {
    index: number;
    isCollapsed: boolean;
    isRest: boolean;
    isCritical: boolean;
    isDetonating: boolean; // Triggers particle explosion
    isPaused: boolean;
}

export const ArenaTile: React.FC<ArenaTileProps> = React.memo(({
    index,
    isCollapsed,
    isRest,
    isCritical,
    isDetonating,
    isPaused,
}) => {
    // ─── Geometric offset based on grid pos ─────────────────
    const { row, col } = useMemo(() => getTileGridPos(index), [index]);

    // Center of tile in Isometric space
    // dx = 60, dy = 30
    const cx = 180 + (col - row) * 58;
    const cy = 180 + (col + row) * 29;

    // ─── Animation values ────────────────────────────────────
    const fallY = useRef(new Animated.Value(0)).current;
    const tilt = useRef(new Animated.Value(0)).current;
    const opacity = useRef(new Animated.Value(1)).current;
    const vibrationX = useRef(new Animated.Value(0)).current;

    // ─── Collapse / Rebuild Animation logic ──────────────────
    useEffect(() => {
        if (isCollapsed) {
            // Drop down aggressively + tilt + fade
            Animated.parallel([
                Animated.timing(fallY, {
                    toValue: 240,
                    duration: 700,
                    easing: Easing.bezier(0.36, 0.07, 0.19, 0.97),
                    useNativeDriver: true,
                }),
                Animated.timing(tilt, {
                    toValue: (Math.random() - 0.5) * 35,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: 500,
                    delay: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            // Rebuild: fly up from the depths and slam into place
            Animated.parallel([
                Animated.spring(fallY, {
                    toValue: 0,
                    friction: 6,
                    tension: 40,
                    useNativeDriver: true,
                }),
                Animated.spring(tilt, {
                    toValue: 0,
                    friction: 5,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [isCollapsed]);

    // ─── Sudden Death Vibration (Last 15 seconds) ──────────
    useEffect(() => {
        let vibrateLoop: Animated.CompositeAnimation | null = null;
        if (isCritical && !isCollapsed && !isPaused) {
            vibrateLoop = Animated.loop(
                Animated.sequence([
                    Animated.timing(vibrationX, {
                        toValue: 1.5,
                        duration: 50 + Math.random() * 30,
                        useNativeDriver: true,
                    }),
                    Animated.timing(vibrationX, {
                        toValue: -1.5,
                        duration: 50 + Math.random() * 30,
                        useNativeDriver: true,
                    }),
                ])
            );
            vibrateLoop.start();
        } else {
            vibrationX.setValue(0);
        }
        return () => vibrateLoop?.stop();
    }, [isCritical, isCollapsed, isPaused]);

    // ─── Colors and Gradients based on phase ──────────────────
    const themeColors = useMemo(() => {
        if (isCritical) {
            return {
                top: COLORS.tileTopCritical,
                side: COLORS.tileSideCritical,
                border: COLORS.tileBorderCritical,
                glow: COLORS.tileGlowCritical,
            };
        }
        if (isRest) {
            return {
                top: COLORS.tileTopRest,
                side: COLORS.tileSideRest,
                border: COLORS.tileBorderRest,
                glow: COLORS.tileGlowRest,
            };
        }
        return {
            top: COLORS.tileTopActive,
            side: COLORS.tileSideActive,
            border: COLORS.tileBorderActive,
            glow: COLORS.tileGlowActive,
        };
    }, [isCritical, isRest]);

    // ─── Create Isometric Coordinate strings ──────────────────
    // Points relative to (cx, cy)
    const topPoints = `${cx},${cy - 29} ${cx + 58},${cy} ${cx},${cy + 29} ${cx - 58},${cy}`;
    const leftPoints = `${cx - 58},${cy} ${cx},${cy + 29} ${cx},${cy + 29 + TILE_HEIGHT} ${cx - 58},${cy + TILE_HEIGHT}`;
    const rightPoints = `${cx},${cy + 29} ${cx + 58},${cy} ${cx + 58},${cy + TILE_HEIGHT} ${cx},${cy + 29 + TILE_HEIGHT}`;

    // Apply translation transformations
    const tileTransform = {
        transform: [
            { translateY: fallY },
            { translateX: vibrationX },
            { rotate: tilt.interpolate({
                inputRange: [-45, 45],
                outputRange: ['-45deg', '45deg']
            }) }
        ]
    };

    return (
        <AnimatedG opacity={opacity} transform={tileTransform.transform as any}>
            {/* Front-Left extruded face */}
            <Polygon
                points={leftPoints}
                fill={themeColors.side}
                stroke={themeColors.border}
                strokeWidth={0.5}
                opacity={0.8}
            />

            {/* Front-Right extruded face */}
            <Polygon
                points={rightPoints}
                fill={themeColors.side}
                stroke={themeColors.border}
                strokeWidth={0.5}
                opacity={0.9}
            />

            {/* Top walkable face */}
            <Polygon
                points={topPoints}
                fill={themeColors.top}
                stroke={themeColors.border}
                strokeWidth={1.5}
            />

            {/* Laser borders on the edges of the top face */}
            <Line
                x1={cx - 58}
                y1={cy}
                x2={cx}
                y2={cy + 29}
                stroke={themeColors.border}
                strokeWidth={2}
                opacity={0.9}
            />
            <Line
                x1={cx}
                y1={cy + 29}
                x2={cx + 58}
                y2={cy}
                stroke={themeColors.border}
                strokeWidth={2}
                opacity={0.9}
            />

            {/* Subtle inner grid lines on the top face for a high-tech style */}
            <Line
                x1={cx - 29}
                y1={cy - 14.5}
                x2={cx + 29}
                y2={cy + 14.5}
                stroke={themeColors.border}
                strokeWidth={0.5}
                opacity={0.2}
            />
            <Line
                x1={cx - 29}
                y1={cy + 14.5}
                x2={cx + 29}
                y2={cy - 14.5}
                stroke={themeColors.border}
                strokeWidth={0.5}
                opacity={0.2}
            />
        </AnimatedG>
    );
});
