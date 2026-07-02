/**
 * HolographicTypography.tsx — Architectural time & status projections
 *
 * Integrated typography elements:
 * 1. Isometric text projected flat on the arena floor (RND 1, FIGHT, REST)
 * 2. Vertical floating hologram displaying the main countdown time (integrated into the space)
 * 3. Vertical laser beams projecting upward from the platform edges
 */

import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { G, Text, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { COLORS } from './TheArenaConfig';
import { formatTime } from '../../utils/formatTime';

interface HolographicTypographyProps {
    timeRemaining: number;
    currentRound: number;
    status: 'idle' | 'warmup' | 'running' | 'rest' | 'paused' | 'finished';
    isCritical: boolean;
    isFinalCountdown: boolean;
}

export const HolographicTypography: React.FC<HolographicTypographyProps> = React.memo(({
    timeRemaining,
    currentRound,
    status,
    isCritical,
    isFinalCountdown,
}) => {
    const isRest = status === 'rest';
    const isIdle = status === 'idle';
    const isFinished = status === 'finished';
    const isWarmup = status === 'warmup';

    // ─── Formatting ──────────────────────────────────────────
    const displayTime = formatTime(Math.ceil(timeRemaining));

    // ─── Colors based on phase ───────────────────────────────
    const colorTheme = useMemo(() => {
        if (isCritical || isFinalCountdown) {
            return {
                text: COLORS.holoRed,
                lightBeam: COLORS.holoRedDim,
            };
        }
        if (isRest) {
            return {
                text: COLORS.holoRest,
                lightBeam: COLORS.holoRestDim,
            };
        }
        return {
            text: COLORS.holoCyan,
            lightBeam: COLORS.holoCyanDim,
        };
    }, [isCritical, isFinalCountdown, isRest]);

    // ─── Matrix transformations ──────────────────────────────
    // 1. Isometric floor projection matrix
    const floorMatrix = "matrix(0.866, 0.5, -0.866, 0.5, 180, 180)";

    // 2. Vertical standing hologram matrix (projects on the left wall perspective)
    // Standing up along the Y axis, angled 30 degrees
    const verticalMatrix = "matrix(0.866, -0.5, 0, 1, 180, 95)";

    return (
        <G>
            <Defs>
                <LinearGradient id="beamGradient" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0%" stopColor={colorTheme.lightBeam} stopOpacity="0.8" />
                    <Stop offset="100%" stopColor={colorTheme.lightBeam} stopOpacity="0" />
                </LinearGradient>
            </Defs>

            {/* ─── Vertical Holographic Light Beams ──────────────── */}
            {!isIdle && !isFinished && (
                <G>
                    {/* Central projection beam */}
                    <Rect
                        x={179}
                        y={20}
                        width={2}
                        height={160}
                        fill="url(#beamGradient)"
                        opacity={0.6}
                    />
                    {/* Flanking light beam 1 */}
                    <Rect
                        x={120}
                        y={50}
                        width={1}
                        height={130}
                        fill="url(#beamGradient)"
                        opacity={0.3}
                    />
                    {/* Flanking light beam 2 */}
                    <Rect
                        x={240}
                        y={50}
                        width={1}
                        height={130}
                        fill="url(#beamGradient)"
                        opacity={0.3}
                    />
                </G>
            )}

            {/* ─── Projected Flat Floor Typography ───────────────── */}
            <G transform={floorMatrix}>
                {/* Projected Round Number */}
                {!isFinished && (
                    <Text
                        x={0}
                        y={-10}
                        fill={colorTheme.text}
                        fontSize={32}
                        fontWeight="900"
                        letterSpacing={4}
                        textAnchor="middle"
                        opacity={0.18}
                    >
                        {isRest ? `REST` : isWarmup ? `WARM` : `RND ${currentRound}`}
                    </Text>
                )}
                {/* Decorative border */}
                <Text
                    x={0}
                    y={15}
                    fill={colorTheme.text}
                    fontSize={10}
                    fontWeight="800"
                    letterSpacing={8}
                    textAnchor="middle"
                    opacity={0.25}
                >
                    {status === 'paused' ? 'PAUSED' : 'THE ARENA'}
                </Text>
            </G>

            {/* ─── Standing Holographic Time typography ───────────── */}
            {!isIdle && !isFinished && (
                <G transform={verticalMatrix}>
                    <Text
                        x={0}
                        y={0}
                        fill={colorTheme.text}
                        fontSize={58}
                        fontWeight="900"
                        letterSpacing={-2}
                        fontFamily="monospace"
                        textAnchor="middle"
                        opacity={0.9}
                    >
                        {displayTime}
                    </Text>

                    {/* Hologram lines / glitches */}
                    <Rect
                        x={-80}
                        y={-40}
                        width={160}
                        height={0.5}
                        fill={colorTheme.text}
                        opacity={0.35}
                    />
                    <Rect
                        x={-80}
                        y={5}
                        width={160}
                        height={0.5}
                        fill={colorTheme.text}
                        opacity={0.35}
                    />
                </G>
            )}
        </G>
    );
});
