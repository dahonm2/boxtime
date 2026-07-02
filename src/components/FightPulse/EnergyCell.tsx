/**
 * EnergyCell.tsx — Individual energy cell component
 *
 * Each cell represents a time segment. Cells can be:
 * - Active (filled with plasma energy)
 * - Depleted (dark, shattered)
 * - Transitioning (shattering, rebuilding)
 *
 * Visual features:
 * - Plasma gradient fill
 * - Glow border that intensifies as energy drops
 * - Subtle inner light animation
 * - Shatter/dissolve animation when depleted
 */

import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import {
    CELL_HEIGHT,
    CELL_WIDTH,
    CELL_BORDER_RADIUS,
    COLORS,
} from './EnergyCoreConfig';

interface EnergyCellProps {
    index: number;
    isActive: boolean;
    isCurrentlyDepleting: boolean; // The cell currently losing energy
    energyRatio: number; // 0-1, overall remaining energy
    isRest: boolean;
    isCritical: boolean; // Last 10 seconds
    isFinalCountdown: boolean; // Last 3 seconds
    isExploding: boolean; // Cell is exploding in final countdown
    isPaused: boolean;
    intensity: number; // 0-1, pulse intensity for impacts
}

export const EnergyCell: React.FC<EnergyCellProps> = React.memo(({
    index,
    isActive,
    isCurrentlyDepleting,
    energyRatio,
    isRest,
    isCritical,
    isFinalCountdown,
    isExploding,
    isPaused,
    intensity,
}) => {
    // ─── Animated values ─────────────────────────────────────
    const fillOpacity = useRef(new Animated.Value(isActive ? 1 : 0)).current;
    const cellScale = useRef(new Animated.Value(1)).current;
    const cellTranslateX = useRef(new Animated.Value(0)).current;
    const glowOpacity = useRef(new Animated.Value(0)).current;
    const crackOpacity = useRef(new Animated.Value(0)).current;
    const shatterRotate = useRef(new Animated.Value(0)).current;
    const shatterTranslateX = useRef(new Animated.Value(0)).current;
    const shatterTranslateY = useRef(new Animated.Value(0)).current;
    const shatterScale = useRef(new Animated.Value(1)).current;
    const innerLightOffset = useRef(new Animated.Value(0)).current;
    const vibrateAnim = useRef<Animated.CompositeAnimation | null>(null);
    const breatheAnim = useRef<Animated.CompositeAnimation | null>(null);

    // ─── Fill state animation ────────────────────────────────
    useEffect(() => {
        Animated.timing(fillOpacity, {
            toValue: isActive ? 1 : 0.08,
            duration: isExploding ? 150 : 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start();
    }, [isActive, isExploding]);

    // ─── Explosion animation ─────────────────────────────────
    useEffect(() => {
        if (isExploding) {
            const direction = Math.random() > 0.5 ? 1 : -1;
            Animated.parallel([
                Animated.timing(shatterScale, {
                    toValue: 1.6,
                    duration: 300,
                    easing: Easing.out(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(shatterTranslateX, {
                    toValue: direction * (40 + Math.random() * 60),
                    duration: 350,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(shatterTranslateY, {
                    toValue: -(20 + Math.random() * 40),
                    duration: 350,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
                Animated.timing(shatterRotate, {
                    toValue: direction * (15 + Math.random() * 30),
                    duration: 350,
                    useNativeDriver: true,
                }),
                Animated.sequence([
                    Animated.timing(fillOpacity, {
                        toValue: 1.5,
                        duration: 80,
                        useNativeDriver: true,
                    }),
                    Animated.timing(fillOpacity, {
                        toValue: 0,
                        duration: 250,
                        useNativeDriver: true,
                    }),
                ]),
            ]).start();
        } else {
            // Reset shatter state
            shatterScale.setValue(1);
            shatterTranslateX.setValue(0);
            shatterTranslateY.setValue(0);
            shatterRotate.setValue(0);
        }
    }, [isExploding]);

    // ─── Vibration for critical phase ────────────────────────
    useEffect(() => {
        if (isCritical && isActive && !isPaused) {
            const vibrationIntensity = isFinalCountdown ? 4 : 2;
            vibrateAnim.current = Animated.loop(
                Animated.sequence([
                    Animated.timing(cellTranslateX, {
                        toValue: vibrationIntensity,
                        duration: 40 + Math.random() * 30,
                        easing: Easing.linear,
                        useNativeDriver: true,
                    }),
                    Animated.timing(cellTranslateX, {
                        toValue: -vibrationIntensity,
                        duration: 40 + Math.random() * 30,
                        easing: Easing.linear,
                        useNativeDriver: true,
                    }),
                ])
            );
            vibrateAnim.current.start();

            // Cracks appear
            Animated.timing(crackOpacity, {
                toValue: isFinalCountdown ? 0.9 : 0.5,
                duration: 600,
                useNativeDriver: true,
            }).start();
        } else {
            vibrateAnim.current?.stop();
            Animated.timing(cellTranslateX, {
                toValue: 0,
                duration: 100,
                useNativeDriver: true,
            }).start();
            Animated.timing(crackOpacity, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }).start();
        }
    }, [isCritical, isFinalCountdown, isActive, isPaused]);

    // ─── Rest breathing animation ────────────────────────────
    useEffect(() => {
        if (isRest && isActive && !isPaused) {
            breatheAnim.current = Animated.loop(
                Animated.sequence([
                    Animated.timing(cellScale, {
                        toValue: 1.02,
                        duration: 1500,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(cellScale, {
                        toValue: 0.98,
                        duration: 1500,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                ])
            );
            breatheAnim.current.start();
        } else {
            breatheAnim.current?.stop();
            Animated.timing(cellScale, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true,
            }).start();
        }
    }, [isRest, isActive, isPaused]);

    // ─── Glow intensity based on energy state ────────────────
    useEffect(() => {
        const targetGlow = isActive
            ? isRest
                ? 0.3
                : isFinalCountdown
                    ? 0.95
                    : isCritical
                        ? 0.7
                        : energyRatio < 0.5
                            ? 0.5
                            : 0.2
            : 0;

        Animated.timing(glowOpacity, {
            toValue: targetGlow,
            duration: 400,
            useNativeDriver: true,
        }).start();
    }, [isActive, isRest, isCritical, isFinalCountdown, energyRatio]);

    // ─── Inner light sweep ───────────────────────────────────
    useEffect(() => {
        if (isActive && !isPaused && !isRest) {
            Animated.loop(
                Animated.timing(innerLightOffset, {
                    toValue: 1,
                    duration: 2000 + index * 100,
                    easing: Easing.linear,
                    useNativeDriver: true,
                })
            ).start();
        }
    }, [isActive, isPaused, isRest]);

    // ─── Determine colors ────────────────────────────────────
    const cellColor = useMemo(() => {
        if (!isActive) return COLORS.energyDepleted;
        if (isRest) return COLORS.restCellFill;
        if (isFinalCountdown) return COLORS.energyCritical;
        if (isCritical) return COLORS.energyLow;
        if (energyRatio < 0.35) return COLORS.energyLow;
        if (energyRatio < 0.6) return COLORS.energyMid;
        return COLORS.energyFull;
    }, [isActive, isRest, isCritical, isFinalCountdown, energyRatio]);

    const borderColor = useMemo(() => {
        if (!isActive) return 'transparent';
        if (isRest) return COLORS.restGlow;
        if (isFinalCountdown) return COLORS.cellBorderCritical;
        if (isCritical) return COLORS.cellBorderHot;
        return COLORS.cellBorder;
    }, [isActive, isRest, isCritical, isFinalCountdown]);

    const glowColor = useMemo(() => {
        if (isRest) return COLORS.restGlow;
        if (isFinalCountdown || isCritical) return COLORS.plasmaCritical;
        return COLORS.plasmaGlow;
    }, [isRest, isCritical, isFinalCountdown]);

    // ─── Shatter rotation interpolation ──────────────────────
    const rotateInterp = shatterRotate.interpolate({
        inputRange: [-45, 45],
        outputRange: ['-45deg', '45deg'],
    });

    return (
        <Animated.View
            style={[
                styles.cell,
                {
                    opacity: fillOpacity,
                    transform: [
                        { scale: Animated.multiply(cellScale, shatterScale) },
                        { translateX: Animated.add(cellTranslateX, shatterTranslateX) },
                        { translateY: shatterTranslateY },
                        { rotate: rotateInterp },
                    ],
                },
            ]}
        >
            {/* Cell body */}
            <View
                style={[
                    styles.cellBody,
                    {
                        backgroundColor: cellColor,
                        borderColor: borderColor,
                    },
                ]}
            >
                {/* Inner highlight */}
                {isActive && (
                    <View style={[styles.innerHighlight, {
                        backgroundColor: isRest
                            ? 'rgba(94, 92, 230, 0.15)'
                            : isCritical
                                ? 'rgba(255, 23, 68, 0.2)'
                                : 'rgba(0, 229, 255, 0.15)',
                    }]} />
                )}

                {/* Crack overlay — visible during critical phase */}
                <Animated.View
                    style={[
                        styles.crackOverlay,
                        { opacity: crackOpacity },
                    ]}
                >
                    <View style={[styles.crackLine, { left: '30%', width: 1.5, height: '80%', transform: [{ rotate: '15deg' }] }]} />
                    <View style={[styles.crackLine, { right: '25%', width: 1, height: '60%', transform: [{ rotate: '-20deg' }] }]} />
                    <View style={[styles.crackLine, { left: '55%', width: 1, height: '50%', transform: [{ rotate: '8deg' }] }]} />
                </Animated.View>
            </View>

            {/* Glow outline */}
            <Animated.View
                style={[
                    styles.glowLayer,
                    {
                        borderColor: glowColor,
                        opacity: glowOpacity,
                        shadowColor: glowColor,
                    },
                ]}
            />
        </Animated.View>
    );
});

const styles = StyleSheet.create({
    cell: {
        width: CELL_WIDTH,
        height: CELL_HEIGHT,
        marginVertical: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cellBody: {
        width: '100%',
        height: '100%',
        borderRadius: CELL_BORDER_RADIUS,
        borderWidth: 1,
        overflow: 'hidden',
    },
    innerHighlight: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '40%',
        borderTopLeftRadius: CELL_BORDER_RADIUS,
        borderTopRightRadius: CELL_BORDER_RADIUS,
    },
    crackOverlay: {
        ...StyleSheet.absoluteFillObject,
    },
    crackLine: {
        position: 'absolute',
        top: '10%',
        backgroundColor: COLORS.crackLine,
    },
    glowLayer: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: CELL_BORDER_RADIUS + 2,
        borderWidth: 2,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 8,
    },
});
