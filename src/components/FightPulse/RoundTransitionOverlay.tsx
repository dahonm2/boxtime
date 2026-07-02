/**
 * RoundTransitionOverlay.tsx — Handles the dramatic transitions between states
 *
 * Animations covered:
 * 1. Round Start: kinetic impact, cells slam together, flash + shockwave, smoke
 * 2. Round End: freeze-frame, cell shatter, fragments fly
 * 3. Rest Start: rebuild animation, cells float back, blue plasma fill
 * 4. Session Finish: massive shatter, victory state
 */

import React, { useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { COLORS } from './EnergyCoreConfig';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface RoundTransitionOverlayProps {
    status: 'idle' | 'warmup' | 'running' | 'rest' | 'paused' | 'finished';
    currentRound: number;
    totalRounds: number;
}

export const RoundTransitionOverlay: React.FC<RoundTransitionOverlayProps> = React.memo(({
    status,
    currentRound,
    totalRounds,
}) => {
    const prevStatusRef = useRef(status);
    const prevRoundRef = useRef(currentRound);

    // ─── Flash / impact overlay ──────────────────────────────
    const flashOpacity = useRef(new Animated.Value(0)).current;
    const impactRingScale = useRef(new Animated.Value(0.2)).current;
    const impactRingOpacity = useRef(new Animated.Value(0)).current;

    // Smoke particles
    const smokeParticles = useRef(
        Array.from({ length: 8 }, () => ({
            opacity: new Animated.Value(0),
            translateX: new Animated.Value(0),
            translateY: new Animated.Value(0),
            scale: new Animated.Value(0.5),
        }))
    ).current;

    // Freeze-frame
    const freezeOpacity = useRef(new Animated.Value(0)).current;

    // Fragment particles (round end)
    const fragments = useRef(
        Array.from({ length: 12 }, () => ({
            opacity: new Animated.Value(0),
            translateX: new Animated.Value(0),
            translateY: new Animated.Value(0),
            rotate: new Animated.Value(0),
            scale: new Animated.Value(1),
        }))
    ).current;

    // Rebuild shimmer
    const rebuildShimmer = useRef(new Animated.Value(0)).current;

    // ─── Detect transitions ─────────────────────────────────
    useEffect(() => {
        const prev = prevStatusRef.current;

        // ROUND START (from idle, rest, or warmup → running)
        if (status === 'running' && (prev === 'idle' || prev === 'rest' || prev === 'warmup')) {
            playRoundStartAnimation();
        }

        // ROUND END → REST
        if (status === 'rest' && prev === 'running') {
            playRoundEndAnimation();
        }

        // REST START (rebuild)
        if (status === 'rest' && prev === 'running') {
            setTimeout(() => playRebuildAnimation(), 500);
        }

        // FINISHED
        if (status === 'finished' && prev === 'running') {
            playFinishAnimation();
        }

        prevStatusRef.current = status;
        prevRoundRef.current = currentRound;
    }, [status, currentRound]);

    // ─── Round Start Animation ───────────────────────────────
    const playRoundStartAnimation = () => {
        // 1. Flash
        flashOpacity.setValue(0.9);
        Animated.timing(flashOpacity, {
            toValue: 0,
            duration: 400,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start();

        // 2. Impact ring (shockwave)
        impactRingScale.setValue(0.2);
        impactRingOpacity.setValue(0.8);
        Animated.parallel([
            Animated.timing(impactRingScale, {
                toValue: 3,
                duration: 600,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }),
            Animated.timing(impactRingOpacity, {
                toValue: 0,
                duration: 600,
                useNativeDriver: true,
            }),
        ]).start();

        // 3. Smoke particles
        smokeParticles.forEach((particle, i) => {
            const angle = (Math.PI * 2 * i) / smokeParticles.length;
            const dist = 40 + Math.random() * 80;
            const delay = i * 40;

            setTimeout(() => {
                particle.opacity.setValue(0.4 + Math.random() * 0.3);
                particle.scale.setValue(0.5 + Math.random() * 0.5);
                particle.translateX.setValue(0);
                particle.translateY.setValue(0);

                Animated.parallel([
                    Animated.timing(particle.opacity, {
                        toValue: 0,
                        duration: 800 + Math.random() * 400,
                        useNativeDriver: true,
                    }),
                    Animated.timing(particle.translateX, {
                        toValue: Math.cos(angle) * dist,
                        duration: 700,
                        easing: Easing.out(Easing.cubic),
                        useNativeDriver: true,
                    }),
                    Animated.timing(particle.translateY, {
                        toValue: Math.sin(angle) * dist,
                        duration: 700,
                        easing: Easing.out(Easing.cubic),
                        useNativeDriver: true,
                    }),
                    Animated.timing(particle.scale, {
                        toValue: 1.5 + Math.random(),
                        duration: 900,
                        easing: Easing.out(Easing.ease),
                        useNativeDriver: true,
                    }),
                ]).start();
            }, delay);
        });
    };

    // ─── Round End Animation ─────────────────────────────────
    const playRoundEndAnimation = () => {
        // 1. Freeze-frame flash
        freezeOpacity.setValue(0.15);
        Animated.timing(freezeOpacity, {
            toValue: 0,
            duration: 300,
            delay: 200,
            useNativeDriver: true,
        }).start();

        // 2. Fragments fly outward
        fragments.forEach((frag, i) => {
            const angle = (Math.PI * 2 * i) / fragments.length + (Math.random() - 0.5) * 0.5;
            const dist = 60 + Math.random() * 120;
            const delay = i * 25;

            setTimeout(() => {
                frag.opacity.setValue(0.8);
                frag.scale.setValue(0.8 + Math.random() * 0.5);
                frag.translateX.setValue(0);
                frag.translateY.setValue(0);
                frag.rotate.setValue(0);

                Animated.parallel([
                    Animated.timing(frag.opacity, {
                        toValue: 0,
                        duration: 600 + Math.random() * 300,
                        useNativeDriver: true,
                    }),
                    Animated.timing(frag.translateX, {
                        toValue: Math.cos(angle) * dist,
                        duration: 500,
                        easing: Easing.out(Easing.cubic),
                        useNativeDriver: true,
                    }),
                    Animated.timing(frag.translateY, {
                        toValue: Math.sin(angle) * dist + 30, // slight gravity
                        duration: 500,
                        easing: Easing.out(Easing.cubic),
                        useNativeDriver: true,
                    }),
                    Animated.timing(frag.rotate, {
                        toValue: (Math.random() - 0.5) * 360,
                        duration: 600,
                        useNativeDriver: true,
                    }),
                    Animated.timing(frag.scale, {
                        toValue: 0,
                        duration: 700,
                        useNativeDriver: true,
                    }),
                ]).start();
            }, delay);
        });
    };

    // ─── Rebuild Animation ───────────────────────────────────
    const playRebuildAnimation = () => {
        rebuildShimmer.setValue(0);
        Animated.loop(
            Animated.timing(rebuildShimmer, {
                toValue: 1,
                duration: 2000,
                easing: Easing.linear,
                useNativeDriver: true,
            }),
            { iterations: 3 }
        ).start();
    };

    // ─── Finish Animation ────────────────────────────────────
    const playFinishAnimation = () => {
        playRoundEndAnimation();

        // Double flash for dramatic effect
        flashOpacity.setValue(0.7);
        Animated.sequence([
            Animated.timing(flashOpacity, {
                toValue: 0.1,
                duration: 200,
                useNativeDriver: true,
            }),
            Animated.timing(flashOpacity, {
                toValue: 0.5,
                duration: 100,
                useNativeDriver: true,
            }),
            Animated.timing(flashOpacity, {
                toValue: 0,
                duration: 500,
                useNativeDriver: true,
            }),
        ]).start();
    };

    // ─── Fragment rotation interpolation ─────────────────────
    const getFragRotation = (frag: typeof fragments[0]) =>
        frag.rotate.interpolate({
            inputRange: [-360, 360],
            outputRange: ['-360deg', '360deg'],
        });

    const rebuildShimmerTranslateY = rebuildShimmer.interpolate({
        inputRange: [0, 1],
        outputRange: [300, -300],
    });

    return (
        <View style={styles.container} pointerEvents="none">
            {/* Flash overlay */}
            <Animated.View
                style={[styles.flashOverlay, { opacity: flashOpacity }]}
            />

            {/* Impact ring (shockwave) */}
            <Animated.View
                style={[
                    styles.impactRing,
                    {
                        opacity: impactRingOpacity,
                        transform: [{ scale: impactRingScale }],
                    },
                ]}
            />

            {/* Freeze frame overlay */}
            <Animated.View
                style={[
                    styles.freezeOverlay,
                    { opacity: freezeOpacity },
                ]}
            />

            {/* Smoke particles */}
            {smokeParticles.map((particle, i) => (
                <Animated.View
                    key={`smoke-${i}`}
                    style={[
                        styles.smokeParticle,
                        {
                            opacity: particle.opacity,
                            transform: [
                                { translateX: particle.translateX },
                                { translateY: particle.translateY },
                                { scale: particle.scale },
                            ],
                        },
                    ]}
                />
            ))}

            {/* Fragment particles */}
            {fragments.map((frag, i) => (
                <Animated.View
                    key={`frag-${i}`}
                    style={[
                        styles.fragment,
                        {
                            opacity: frag.opacity,
                            backgroundColor: [
                                COLORS.plasmaCore,
                                COLORS.energyFull,
                                COLORS.sparkBright,
                                COLORS.energyMid,
                                COLORS.plasmaCore,
                                COLORS.sparkYellow,
                                COLORS.energyFull,
                                COLORS.sparkOrange,
                                COLORS.plasmaCore,
                                COLORS.sparkBright,
                                COLORS.energyMid,
                                COLORS.sparkYellow,
                            ][i],
                            transform: [
                                { translateX: frag.translateX },
                                { translateY: frag.translateY },
                                { rotate: getFragRotation(frag) },
                                { scale: frag.scale },
                            ],
                        },
                    ]}
                />
            ))}

            {/* Rebuild shimmer */}
            {status === 'rest' && (
                <Animated.View
                    style={[
                        styles.rebuildShimmer,
                        {
                            opacity: 0.15,
                            transform: [{ translateY: rebuildShimmerTranslateY }],
                        },
                    ]}
                />
            )}
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
    },
    flashOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#FFFFFF',
    },
    impactRing: {
        position: 'absolute',
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 3,
        borderColor: COLORS.plasmaCore,
    },
    freezeOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#FFFFFF',
    },
    smokeParticle: {
        position: 'absolute',
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: COLORS.smokeLight,
    },
    fragment: {
        position: 'absolute',
        width: 8,
        height: 4,
        borderRadius: 2,
    },
    rebuildShimmer: {
        position: 'absolute',
        width: 100,
        height: 60,
        borderRadius: 30,
        backgroundColor: COLORS.restGlow,
    },
});
