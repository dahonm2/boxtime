/**
 * HUDBackground.tsx — Sci-fi background grid and atmospheric effects
 *
 * Creates the futuristic combat HUD environment:
 * - Subtle grid pattern
 * - Ambient particle field
 * - Corner HUD brackets
 * - Atmospheric glow zones
 */

import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { COLORS } from './EnergyCoreConfig';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface HUDBackgroundProps {
    status: 'idle' | 'warmup' | 'running' | 'rest' | 'paused' | 'finished';
    isCritical: boolean;
}

export const HUDBackground: React.FC<HUDBackgroundProps> = React.memo(({
    status,
    isCritical,
}) => {
    const isActive = status !== 'idle' && status !== 'finished';
    const isRest = status === 'rest';

    // Ambient particles
    const particles = useRef(
        Array.from({ length: 15 }, () => ({
            opacity: new Animated.Value(0),
            translateY: new Animated.Value(Math.random() * SCREEN_HEIGHT),
            translateX: new Animated.Value(Math.random() * SCREEN_WIDTH - SCREEN_WIDTH / 2),
        }))
    ).current;

    const gridOpacity = useRef(new Animated.Value(0.03)).current;
    const cornerBracketOpacity = useRef(new Animated.Value(0.2)).current;
    const ambientGlowOpacity = useRef(new Animated.Value(0.1)).current;

    // ─── Particle animation ─────────────────────────────────
    useEffect(() => {
        if (isActive) {
            particles.forEach((p, i) => {
                const duration = 3000 + Math.random() * 4000;
                const delay = i * 200;

                setTimeout(() => {
                    Animated.loop(
                        Animated.sequence([
                            Animated.parallel([
                                Animated.timing(p.opacity, {
                                    toValue: 0.15 + Math.random() * 0.15,
                                    duration: duration * 0.3,
                                    useNativeDriver: true,
                                }),
                                Animated.timing(p.translateY, {
                                    toValue: -50,
                                    duration: duration,
                                    easing: Easing.linear,
                                    useNativeDriver: true,
                                }),
                            ]),
                            Animated.parallel([
                                Animated.timing(p.opacity, {
                                    toValue: 0,
                                    duration: duration * 0.3,
                                    useNativeDriver: true,
                                }),
                            ]),
                            // Reset
                            Animated.timing(p.translateY, {
                                toValue: SCREEN_HEIGHT + 20,
                                duration: 0,
                                useNativeDriver: true,
                            }),
                        ])
                    ).start();
                }, delay);
            });
        }
    }, [isActive]);

    // ─── Grid & bracket animation ────────────────────────────
    useEffect(() => {
        Animated.timing(gridOpacity, {
            toValue: isActive ? 0.05 : 0.02,
            duration: 500,
            useNativeDriver: true,
        }).start();

        Animated.timing(cornerBracketOpacity, {
            toValue: isActive ? (isCritical ? 0.6 : 0.3) : 0.1,
            duration: 500,
            useNativeDriver: true,
        }).start();

        Animated.timing(ambientGlowOpacity, {
            toValue: isCritical ? 0.2 : isRest ? 0.15 : 0.08,
            duration: 600,
            useNativeDriver: true,
        }).start();
    }, [isActive, isCritical, isRest]);

    const bracketColor = useMemo(() => {
        if (isCritical) return COLORS.energyCritical;
        if (isRest) return COLORS.restPlasma;
        return COLORS.plasmaCore;
    }, [isCritical, isRest]);

    const glowColor = useMemo(() => {
        if (isCritical) return COLORS.plasmaCritical;
        if (isRest) return COLORS.restGlow;
        return COLORS.plasmaGlow;
    }, [isCritical, isRest]);

    const particleColor = useMemo(() => {
        if (isCritical) return COLORS.energyCritical;
        if (isRest) return COLORS.restPlasma;
        return COLORS.plasmaCore;
    }, [isCritical, isRest]);

    return (
        <View style={styles.container} pointerEvents="none">
            {/* Grid lines */}
            <Animated.View style={[styles.gridContainer, { opacity: gridOpacity }]}>
                {/* Horizontal lines */}
                {Array.from({ length: 20 }).map((_, i) => (
                    <View
                        key={`h-${i}`}
                        style={[
                            styles.gridLineH,
                            { top: (i + 1) * (SCREEN_HEIGHT / 21) },
                        ]}
                    />
                ))}
                {/* Vertical lines */}
                {Array.from({ length: 10 }).map((_, i) => (
                    <View
                        key={`v-${i}`}
                        style={[
                            styles.gridLineV,
                            { left: (i + 1) * (SCREEN_WIDTH / 11) },
                        ]}
                    />
                ))}
            </Animated.View>

            {/* Ambient glow (center) */}
            <Animated.View
                style={[
                    styles.ambientGlow,
                    {
                        opacity: ambientGlowOpacity,
                        backgroundColor: glowColor,
                    },
                ]}
            />

            {/* Corner brackets */}
            <Animated.View style={[styles.cornerBracket, styles.topLeft, {
                opacity: cornerBracketOpacity,
                borderColor: bracketColor,
            }]} />
            <Animated.View style={[styles.cornerBracket, styles.topRight, {
                opacity: cornerBracketOpacity,
                borderColor: bracketColor,
            }]} />
            <Animated.View style={[styles.cornerBracket, styles.bottomLeft, {
                opacity: cornerBracketOpacity,
                borderColor: bracketColor,
            }]} />
            <Animated.View style={[styles.cornerBracket, styles.bottomRight, {
                opacity: cornerBracketOpacity,
                borderColor: bracketColor,
            }]} />

            {/* Floating particles */}
            {particles.map((p, i) => (
                <Animated.View
                    key={`particle-${i}`}
                    style={[
                        styles.particle,
                        {
                            opacity: p.opacity,
                            backgroundColor: particleColor,
                            transform: [
                                { translateY: p.translateY },
                                { translateX: p.translateX },
                            ],
                            width: 2 + Math.random() * 2,
                            height: 2 + Math.random() * 2,
                            borderRadius: 2,
                        },
                    ]}
                />
            ))}
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
    },
    gridContainer: {
        ...StyleSheet.absoluteFillObject,
    },
    gridLineH: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 0.5,
        backgroundColor: COLORS.hudGrid,
    },
    gridLineV: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: 0.5,
        backgroundColor: COLORS.hudGrid,
    },
    ambientGlow: {
        position: 'absolute',
        alignSelf: 'center',
        top: '25%',
        width: 250,
        height: 400,
        borderRadius: 125,
    },
    cornerBracket: {
        position: 'absolute',
        width: 30,
        height: 30,
    },
    topLeft: {
        top: 12,
        left: 12,
        borderTopWidth: 2,
        borderLeftWidth: 2,
    },
    topRight: {
        top: 12,
        right: 12,
        borderTopWidth: 2,
        borderRightWidth: 2,
    },
    bottomLeft: {
        bottom: 12,
        left: 12,
        borderBottomWidth: 2,
        borderLeftWidth: 2,
    },
    bottomRight: {
        bottom: 12,
        right: 12,
        borderBottomWidth: 2,
        borderRightWidth: 2,
    },
    particle: {
        position: 'absolute',
        left: '50%',
    },
});
