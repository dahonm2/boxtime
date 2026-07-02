/**
 * TunnelStreaks.tsx — Speed streaks passing the camera
 *
 * Drawn as radial lines extending from the vanishing point outwards.
 * Scaled and shifted to simulate travel velocity.
 */

import React, { useMemo } from 'react';
import { Animated } from 'react-native';
import { Line, G } from 'react-native-svg';
import { VANISHING_POINT, COLORS } from './FightTunnelConfig';

const AnimatedLine = Animated.createAnimatedComponent(Line);

interface TunnelStreaksProps {
    animatedProgress: Animated.Value;
    color: string;
    opacity: number;
}

export const TunnelStreaks: React.FC<TunnelStreaksProps> = React.memo(({
    animatedProgress,
    color,
    opacity,
}) => {
    const cx = VANISHING_POINT.x;
    const cy = VANISHING_POINT.y;

    // Define 12 radial streak vectors starting near the center and projecting outward
    const streakVectors = useMemo(() => {
        return Array.from({ length: 12 }, (_, i) => {
            const angle = (Math.PI * 2 * i) / 12 + (i % 2 === 0 ? 0.15 : -0.1);
            return {
                cos: Math.cos(angle),
                sin: Math.sin(angle),
                length: 40 + (i % 3) * 20, // Variation in lengths
            };
        });
    }, []);

    return (
        <G opacity={opacity}>
            {streakVectors.map((v, i) => {
                // Interpolate start and end positions of each streak line along the vector
                // Start distance from center scales from 30 to 180
                const x1 = animatedProgress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [cx + v.cos * 25, cx + v.cos * 160],
                });
                const y1 = animatedProgress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [cy + v.sin * 25, cy + v.sin * 160],
                });

                const x2 = animatedProgress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [cx + v.cos * (25 + v.length), cx + v.cos * (160 + v.length)],
                });
                const y2 = animatedProgress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [cy + v.sin * (25 + v.length), cy + v.sin * (160 + v.length)],
                });

                // Streak fades in near center, reaches max opacity, then fades out as it rushes off-screen
                const lineOpacity = animatedProgress.interpolate({
                    inputRange: [0, 0.15, 0.8, 1],
                    outputRange: [0, 1, 1, 0],
                });

                return (
                    <AnimatedLine
                        key={`streak-${i}`}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={color}
                        strokeWidth={1.5 + (i % 2 === 0 ? 1 : 0)}
                        opacity={lineOpacity}
                    />
                );
            })}
        </G>
    );
});
