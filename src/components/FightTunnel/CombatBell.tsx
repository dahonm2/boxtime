/**
 * CombatBell.tsx — Giant boxing ring bell located at the center
 *
 * Implements:
 * - Remains at center (vanishing point)
 * - Scales up slowly as distance decreases (time runs out)
 * - In the last 10 seconds, it becomes large and visible
 * - Fills the distance in final 3 seconds
 * - Detonates/flashes on 0
 */

import React, { useMemo, useEffect } from 'react';
import { Animated } from 'react-native';
import { G, Path, Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { VANISHING_POINT, COLORS } from './FightTunnelConfig';

const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CombatBellProps {
    timeRemaining: number;
    status: string;
    isCritical: boolean;
    isFinalCountdown: boolean;
}

export const CombatBell: React.FC<CombatBellProps> = React.memo(({
    timeRemaining,
    status,
    isCritical,
    isFinalCountdown,
}) => {
    const isRunning = status === 'running';

    // ─── Bell Scale based on progress ────────────────────────
    // If running, scale increases as timeRemaining drops
    const bellScale = useMemo(() => {
        if (!isRunning) return 0;
        if (timeRemaining > 30) return 0.15; // Barely visible dot in center
        
        // Scale curves upward
        if (timeRemaining <= 3) {
            // Rapidly expand in final 3s: 1.2 -> 2.5
            const factor = (3 - timeRemaining) / 3; // 0 to 1
            return 1.2 + factor * 1.5;
        }
        if (timeRemaining <= 10) {
            // Last 10s: 0.6 -> 1.2
            const factor = (10 - timeRemaining) / 7;
            return 0.6 + factor * 0.6;
        }
        // Last 30s: 0.15 -> 0.6
        const factor = (30 - timeRemaining) / 20;
        return 0.15 + factor * 0.45;
    }, [timeRemaining, isRunning]);

    // ─── Pulsing Glow animation for last 10 seconds ──────────
    const pulseAnim = React.useRef(new Animated.Value(1)).current;
    useEffect(() => {
        let pulse: Animated.CompositeAnimation | null = null;
        if (isCritical) {
            pulse = Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.25,
                        duration: 350,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 350,
                        useNativeDriver: true,
                    }),
                ])
            );
            pulse.start();
        } else {
            pulseAnim.setValue(1);
        }
        return () => pulse?.stop();
    }, [isCritical]);

    if (!isRunning || timeRemaining > 30) return null;

    const cx = VANISHING_POINT.x;
    const cy = VANISHING_POINT.y;

    // Bell shape path (flat 2D projection outline representing a stylized heavy metallic boxing bell)
    const bellPath = "M -20 10 C -20 -15 -15 -20 0 -20 C 15 -20 20 -15 20 10 L 25 15 L -25 15 Z";

    // Ring bracket path
    const bracketPath = "M -5 -20 L -5 -32 C -5 -35 5 -35 5 -32 L 5 -20";

    const colorTheme = isCritical ? COLORS.portalStrokeCritical : COLORS.portalStrokeActive;

    return (
        <AnimatedG
            transform={[
                { translateX: cx },
                { translateY: cy - 25 },
                { scale: bellScale },
                { scaleX: pulseAnim as any },
                { scaleY: pulseAnim as any },
            ] as any}
        >
            <Defs>
                <RadialGradient id="bellGlow" cx="0%" cy="0%" r="100%">
                    <Stop offset="0%" stopColor={colorTheme} stopOpacity="0.8" />
                    <Stop offset="100%" stopColor={colorTheme} stopOpacity="0" />
                </RadialGradient>
            </Defs>

            {/* Glowing Backdrop Aura */}
            <AnimatedCircle
                cx={0}
                cy={0}
                r={40}
                fill="url(#bellGlow)"
                opacity={0.35}
            />

            {/* Bracket */}
            <Path
                d={bracketPath}
                fill="none"
                stroke={colorTheme}
                strokeWidth={3}
                opacity={0.8}
            />

            {/* Bell core */}
            <Path
                d={bellPath}
                fill="#12131C"
                stroke={colorTheme}
                strokeWidth={3}
            />

            {/* Little center clapper button */}
            <Circle
                cx={0}
                cy={19}
                r={4}
                fill={colorTheme}
            />
        </AnimatedG>
    );
});
