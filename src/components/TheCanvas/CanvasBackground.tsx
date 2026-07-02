/**
 * CanvasBackground.tsx — The boxing ring canvas floor
 *
 * Implements:
 * - Painted lines (Ropes outline, Center circle, Corner labels)
 * - Accumulating signs of battle (Footwork trails, scuffs, sweat drops, chalk dust)
 * - Highlights/Lamps pulsing on each second
 * - Shadows deepening during final 30 seconds
 * - Red corner warning light bars in final 10 seconds
 */

import React, { useMemo } from 'react';
import { Animated } from 'react-native';
import { G, Rect, Line, Circle, Path, Defs, RadialGradient, Stop } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
import {
    CANVAS_SIZE,
    MARKING_BLUE,
    MARKING_RED,
    MARKING_GREY,
    COLORS,
    BATTLE_SCUFFS,
    BATTLE_SWEAT,
    BATTLE_CHALK,
} from './TheCanvasConfig';

interface CanvasBackgroundProps {
    progress: number; // 0 to 1
    status: 'idle' | 'warmup' | 'running' | 'rest' | 'paused' | 'finished';
    isWarning: boolean;
    isCritical: boolean;
    lightPulseOpacity: any; // Animated value for light pulsing
}

export const CanvasBackground: React.FC<CanvasBackgroundProps> = React.memo(({
    progress,
    status,
    isWarning,
    isCritical,
    lightPulseOpacity,
}) => {
    const isRunning = status === 'running';

    // ─── Render markings ─────────────────────────────────────
    const markingsColor = isRunning ? MARKING_GREY : MARKING_BLUE;

    // Deep shadows during final 30 seconds
    const shadowOpacity = useMemo(() => {
        if (!isRunning) return 0.15;
        if (progress > 0.5) return 0.15;
        // Scales from 0.15 to 0.45 as progress goes 0.5 -> 0
        const factor = (0.5 - progress) / 0.5;
        return 0.15 + factor * 0.3;
    }, [progress, isRunning]);

    return (
        <G>
            <Defs>
                {/* Vignette Shadow Gradient */}
                <RadialGradient id="vignetteShadow" cx="50%" cy="50%" r="50%">
                    <Stop offset="70%" stopColor="#000000" stopOpacity="0" />
                    <Stop offset="100%" stopColor="#000000" stopOpacity={shadowOpacity} />
                </RadialGradient>

                {/* ambient spotlight */}
                <RadialGradient id="spotlight" cx="50%" cy="50%" r="65%">
                    <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.3" />
                    <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </RadialGradient>
            </Defs>

            {/* Base Canvas Floor */}
            <Rect
                x={0}
                y={0}
                width={CANVAS_SIZE}
                height={CANVAS_SIZE}
                fill={COLORS.canvas}
            />

            {/* Spotlight overlay (pulsed on each second) */}
            <AnimatedCircle
                cx={CANVAS_SIZE / 2}
                cy={CANVAS_SIZE / 2}
                r={160}
                fill="url(#spotlight)"
                opacity={lightPulseOpacity}
            />

            {/* ─── Painted Ring Markings ─────────────────────────── */}
            {/* Center Circle */}
            <Circle
                cx={CANVAS_SIZE / 2}
                cy={CANVAS_SIZE / 2}
                r={100}
                fill="none"
                stroke={markingsColor}
                strokeWidth={1.5}
                opacity={0.3}
            />
            <Circle
                cx={CANVAS_SIZE / 2}
                cy={CANVAS_SIZE / 2}
                r={12}
                fill="none"
                stroke={markingsColor}
                strokeWidth={1}
                opacity={0.3}
            />

            {/* Red and Blue corner zones */}
            <Path
                d="M 0 0 L 60 0 L 0 60 Z"
                fill={MARKING_RED}
                opacity={0.25}
            />
            <Path
                d="M 360 360 L 300 360 L 360 300 Z"
                fill={MARKING_BLUE}
                opacity={0.25}
            />

            {/* Ropes inner border lines */}
            <Rect
                x={25}
                y={25}
                width={CANVAS_SIZE - 50}
                height={CANVAS_SIZE - 50}
                fill="none"
                stroke={markingsColor}
                strokeWidth={2}
                opacity={0.25}
            />

            {/* ─── Accumulating signs of battle ─────────────────── */}
            {isRunning && (
                <G>
                    {/* Chalk and Dust clouds */}
                    {BATTLE_CHALK.map((c) => {
                        if (progress <= c.progressLimit) {
                            return (
                                <Circle
                                    key={c.id}
                                    cx={c.cx}
                                    cy={c.cy}
                                    r={c.r}
                                    fill={COLORS.chalk}
                                    opacity={0.15}
                                />
                            );
                        }
                        return null;
                    })}

                    {/* Scuff marks / shoe scrapes */}
                    {BATTLE_SCUFFS.map((s) => {
                        if (progress <= s.progressLimit) {
                            return (
                                <Path
                                    key={s.id}
                                    d={s.path}
                                    fill="none"
                                    stroke={COLORS.scuff}
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                />
                            );
                        }
                        return null;
                    })}

                    {/* Sweat droplets */}
                    {BATTLE_SWEAT.map((w) => {
                        if (progress <= w.progressLimit) {
                            return (
                                <Circle
                                    key={w.id}
                                    cx={w.cx}
                                    cy={w.cy}
                                    r={w.rx} // Simplifying to circular sweat drops
                                    fill={COLORS.sweat}
                                    opacity={0.6}
                                />
                            );
                        }
                        return null;
                    })}
                </G>
            )}

            {/* ─── Red Alert Corner Light Bars (Last 10s) ────────── */}
            {isCritical && (
                <G opacity={0.6}>
                    <Rect x={0} y={0} width={CANVAS_SIZE} height={8} fill={COLORS.textRed} />
                    <Rect x={0} y={CANVAS_SIZE - 8} width={CANVAS_SIZE} height={8} fill={COLORS.textRed} />
                    <Rect x={0} y={0} width={8} height={CANVAS_SIZE} fill={COLORS.textRed} />
                    <Rect x={CANVAS_SIZE - 8} y={0} width={8} height={CANVAS_SIZE} fill={COLORS.textRed} />
                </G>
            )}

            {/* Vignette Shadow Overlay (Deepens in last 30s) */}
            <Rect
                x={0}
                y={0}
                width={CANVAS_SIZE}
                height={CANVAS_SIZE}
                fill="url(#vignetteShadow)"
            />
        </G>
    );
});
