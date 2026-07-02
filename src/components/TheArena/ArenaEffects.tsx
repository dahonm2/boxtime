/**
 * ArenaEffects.tsx — Cinematic visual overlays and atmospheric VFX
 *
 * VFX systems covered:
 * 1. Detonation sparks: Radial ejecting particles on tile collapse
 * 2. Sudden Death Strobe: Flashing red grid overlay during warning
 * 3. Ring bell impact: Screen white-out flash
 */

import React, { useEffect, useRef, useMemo, useCallback } from 'react';
import { StyleSheet, Animated, Easing, View } from 'react-native';
import { G, Circle } from 'react-native-svg';
import { COLORS } from './TheArenaConfig';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ArenaEffectsProps {
    status: 'idle' | 'warmup' | 'running' | 'rest' | 'paused' | 'finished';
    timeRemaining: number;
    isCritical: boolean;
    isFinalCountdown: boolean;
    lastDetonatedTile: number; // Index of the tile that just collapsed
}

export const ArenaEffects: React.FC<ArenaEffectsProps> = React.memo(({
    status,
    timeRemaining,
    isCritical,
    isFinalCountdown,
    lastDetonatedTile,
}) => {
    // ─── Spark Particles ─────────────────────────────────────
    const sparkAnims = useRef(
        Array.from({ length: 8 }, () => ({
            opacity: new Animated.Value(0),
            translateX: new Animated.Value(0),
            translateY: new Animated.Value(0),
            scale: new Animated.Value(1),
        }))
    ).current;

    // ─── Flash / Strobe ──────────────────────────────────────
    const strobeOpacity = useRef(new Animated.Value(0)).current;
    const impactFlashOpacity = useRef(new Animated.Value(0)).current;

    const prevSecRef = useRef(Math.ceil(timeRemaining));
    const prevTileRef = useRef(lastDetonatedTile);

    // ─── Trigger sparks on tile detonation ───────────────────
    useEffect(() => {
        if (lastDetonatedTile !== -1 && lastDetonatedTile !== prevTileRef.current) {
            // Find coordinate of the detonated tile
            const row = Math.floor(lastDetonatedTile / 3);
            const col = lastDetonatedTile % 3;
            const tx = 180 + (col - row) * 58;
            const ty = 180 + (col + row) * 29;

            triggerSparks(tx, ty);
        }
        prevTileRef.current = lastDetonatedTile;
    }, [lastDetonatedTile]);

    // ─── Spark radial emitter ────────────────────────────────
    const triggerSparks = useCallback((x: number, y: number) => {
        sparkAnims.forEach((spark, i) => {
            const angle = (Math.PI * 2 * i) / sparkAnims.length + (Math.random() - 0.5) * 0.4;
            const dist = 35 + Math.random() * 45;
            const dx = Math.cos(angle) * dist;
            const dy = Math.sin(angle) * dist;

            spark.opacity.setValue(1);
            spark.scale.setValue(1.2 + Math.random() * 0.5);
            spark.translateX.setValue(x);
            spark.translateY.setValue(y);

            Animated.parallel([
                Animated.timing(spark.opacity, {
                    toValue: 0,
                    duration: 350 + Math.random() * 150,
                    useNativeDriver: true,
                }),
                Animated.timing(spark.translateX, {
                    toValue: x + dx,
                    duration: 400,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(spark.translateY, {
                    toValue: y + dy - 20, // eject slightly upward
                    duration: 400,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(spark.scale, {
                    toValue: 0,
                    duration: 450,
                    useNativeDriver: true,
                }),
            ]).start();
        });
    }, [sparkAnims]);

    // ─── Warning Strobe loops (Last 15 seconds) ──────────────
    useEffect(() => {
        let strobeLoop: Animated.CompositeAnimation | null = null;
        if (isCritical) {
            strobeLoop = Animated.loop(
                Animated.sequence([
                    Animated.timing(strobeOpacity, {
                        toValue: 0.15,
                        duration: 100,
                        useNativeDriver: true,
                    }),
                    Animated.timing(strobeOpacity, {
                        toValue: 0,
                        duration: 250,
                        useNativeDriver: true,
                    }),
                    Animated.delay(400),
                ])
            );
            strobeLoop.start();
        } else {
            strobeOpacity.setValue(0);
        }
        return () => strobeLoop?.stop();
    }, [isCritical]);

    // ─── Bell Impact Flash (Round start / end) ──────────────
    const prevStatusRef = useRef(status);
    useEffect(() => {
        const prev = prevStatusRef.current;
        if (
            (status === 'running' && (prev === 'rest' || prev === 'warmup' || prev === 'idle')) ||
            (status === 'rest' && prev === 'running') ||
            (status === 'finished')
        ) {
            // Impact bell flash
            impactFlashOpacity.setValue(0.85);
            Animated.timing(impactFlashOpacity, {
                toValue: 0,
                duration: 600,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }).start();
        }
        prevStatusRef.current = status;
    }, [status]);

    return (
        <G>
            {/* Strobe background overlay */}
            <AnimatedCircle
                cx={180}
                cy={180}
                r={180}
                fill={COLORS.tileBorderCritical}
                opacity={strobeOpacity}
            />

            {/* Impact Flash */}
            <AnimatedCircle
                cx={180}
                cy={180}
                r={220}
                fill="#FFFFFF"
                opacity={impactFlashOpacity}
            />

            {/* Spark Particles */}
            {sparkAnims.map((spark, i) => (
                <AnimatedCircle
                    key={`spark-${i}`}
                    cx={0}
                    cy={0}
                    r={3}
                    fill={isCritical ? COLORS.sparkRed : COLORS.sparkCyan}
                    opacity={spark.opacity}
                    transform={[
                        { translateX: spark.translateX },
                        { translateY: spark.translateY },
                        { scale: spark.scale },
                    ]}
                />
            ))}
        </G>
    );
});
