/**
 * TunnelPortal.tsx — A single structural octagonal frame of the tunnel
 *
 * It scales from the center (vanishing point) outwards, creating a 3D tunnel traversal effect.
 * Staggered over multiple portal elements, it achieves an endless loop.
 */

import React, { useMemo } from 'react';
import { Animated } from 'react-native';
import { Polygon, G } from 'react-native-svg';
import {
    VANISHING_POINT,
    PORTAL_BASE_WIDTH,
    PORTAL_BASE_HEIGHT,
    PORTAL_CORNER_CUT,
} from './FightTunnelConfig';

const AnimatedPolygon = Animated.createAnimatedComponent(Polygon);
const AnimatedG = Animated.createAnimatedComponent(G);

interface TunnelPortalProps {
    /** Staggered animation value (0 to 4+) driving scale */
    animatedScale: Animated.Value | Animated.AnimatedInterpolation<number>;
    strokeColor: string;
    glowColor: string;
    opacity: number | Animated.Value | Animated.AnimatedInterpolation<number>;
}

export const TunnelPortal: React.FC<TunnelPortalProps> = React.memo(({
    animatedScale,
    strokeColor,
    glowColor,
    opacity,
}) => {
    // ─── Draw the portal path at scale = 1 ───────────────────
    const cx = VANISHING_POINT.x;
    const cy = VANISHING_POINT.y;
    const w = PORTAL_BASE_WIDTH;
    const h = PORTAL_BASE_HEIGHT;
    const cut = PORTAL_CORNER_CUT;

    // Generate points for the octagonal cut-corner portal at scale = 1
    // Points relative to center (0,0)
    const basePoints = useMemo(() => {
        return [
            { x: -w / 2 + cut, y: -h / 2 },
            { x: w / 2 - cut, y: -h / 2 },
            { x: w / 2, y: -h / 2 + cut },
            { x: w / 2, y: h / 2 - cut },
            { x: w / 2 - cut, y: h / 2 },
            { x: -w / 2 + cut, y: h / 2 },
            { x: -w / 2, y: h / 2 - cut },
            { x: -w / 2, y: -h / 2 + cut },
        ];
    }, [w, h, cut]);

    // Construct the points string for SVG using string interpolation and animated scale
    // In React Native SVG, we can't easily animate path/polygon points dynamically with Animated.Value
    // unless we scale the whole group containing it!
    // So we render a static scale=1 polygon, and apply scale transform to the group!
    const pointsString = basePoints.map(p => `${cx + p.x},${cy + p.y}`).join(' ');

    return (
        <AnimatedG
            opacity={opacity}
            transform={[{ scale: animatedScale }] as any}
        >
            {/* Outer Glow frame */}
            <Polygon
                points={pointsString}
                fill="none"
                stroke={glowColor}
                strokeWidth={14}
                opacity={0.35}
            />

            {/* Core Sharp frame */}
            <Polygon
                points={pointsString}
                fill="none"
                stroke={strokeColor}
                strokeWidth={2}
            />
        </AnimatedG>
    );
});
