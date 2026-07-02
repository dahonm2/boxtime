/**
 * TimerControls.tsx — A high-fidelity mechanical dashboard control panel
 * 
 * Features:
 * - Brushed steel dashboard casing with corner screws matching the scoreboard
 * - Satisfying momentary metal toggle switch for "SYSTEM RESET" (flicks down and springs back)
 * - Giant glowing industrial dome button in the center for "IGNITION / RUN"
 * - Heavy yellow safety hazard button on the right for "SKIP ROUND"
 * - Spring-loaded physics and haptic feedback on all interactions
 */

import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Easing, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { INTERVAL_COLORS } from './IntervalTimerConfig';
import { HapticService } from '../../services/HapticService';
import { TimerStatus } from '../../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface TimerControlsProps {
    status: TimerStatus;
    onStart: () => void;
    onPause: () => void;
    onResume: () => void;
    onReset: () => void;
    onSkipRound: () => void;
}

// ─── Momentary Toggle Switch (Reset) ─────────────────────────────────────────
interface ToggleSwitchProps {
    disabled: boolean;
    onPress: () => void;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ disabled, onPress }) => {
    const leverY = useRef(new Animated.Value(0)).current;

    const handlePressIn = () => {
        if (disabled) return;
        HapticService.buttonPress();
        Animated.timing(leverY, {
            toValue: 12,
            duration: 100,
            easing: Easing.linear,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        if (disabled) return;
        Animated.spring(leverY, {
            toValue: 0,
            friction: 4,
            tension: 200,
            useNativeDriver: true,
        }).start(() => {
            onPress();
        });
    };

    return (
        <View style={[styles.controlCol, disabled && styles.disabledControl]}>
            <Text style={styles.industrialLabel}>SYS RESET</Text>

            <Pressable
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={disabled}
                style={styles.switchPlate}
            >
                {/* Vertical slot background */}
                <View style={styles.switchSlot}>
                    {/* Tick marks on plate */}
                    <View style={[styles.switchTick, { top: 4 }]} />
                    <View style={[styles.switchTick, { bottom: 4 }]} />

                    {/* Metal Lever */}
                    <Animated.View
                        style={[
                            styles.switchLever,
                            {
                                transform: [{ translateY: leverY }],
                            },
                        ]}
                    >
                        {/* Chrome shine highlight */}
                        <View style={styles.leverTip} />
                    </Animated.View>
                </View>
            </Pressable>

            <Text style={styles.switchSubLabel}>PULL DOWN</Text>
        </View>
    );
};

// ─── Giant Glowing Ignition Button (Start/Pause) ─────────────────────────────
interface IgnitionButtonProps {
    status: TimerStatus;
    onPress: () => void;
}

const IgnitionButton: React.FC<IgnitionButtonProps> = ({ status, onPress }) => {
    const scale = useRef(new Animated.Value(1)).current;
    const glowOpacity = useRef(new Animated.Value(0.6)).current;

    const isIdle = status === 'idle';
    const isPaused = status === 'paused';
    const isFinished = status === 'finished';
    const isActive = !isIdle && !isFinished && !isPaused;

    // Glowing animation when active
    useEffect(() => {
        let animation: Animated.CompositeAnimation | null = null;
        if (isActive) {
            animation = Animated.loop(
                Animated.sequence([
                    Animated.timing(glowOpacity, {
                        toValue: 1.0,
                        duration: 800,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(glowOpacity, {
                        toValue: 0.5,
                        duration: 800,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                ])
            );
            animation.start();
        } else {
            glowOpacity.setValue(0.6);
        }
        return () => animation?.stop();
    }, [isActive]);

    const handlePressIn = () => {
        HapticService.buttonPress();
        Animated.spring(scale, {
            toValue: 0.90,
            friction: 5,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scale, {
            toValue: 1.0,
            friction: 5,
            useNativeDriver: true,
        }).start(() => {
            onPress();
        });
    };

    // Determine colors based on timer state
    let buttonColor: string = INTERVAL_COLORS.work; // Emerald green for start
    let iconName: keyof typeof Ionicons.glyphMap = 'play';
    let label = 'START';

    if (isActive) {
        buttonColor = INTERVAL_COLORS.warning; // Red for pause
        iconName = 'pause';
        label = 'PAUSE';
    } else if (isPaused) {
        buttonColor = INTERVAL_COLORS.work; // Green for resume
        iconName = 'play';
        label = 'RESUME';
    } else if (isFinished) {
        buttonColor = INTERVAL_COLORS.work;
        iconName = 'refresh';
        label = 'RESTART';
    }

    return (
        <View style={styles.controlCol}>
            <Text style={styles.ignitionLabel}>IGNITION</Text>

            <Animated.View
                style={[
                    styles.ignitionOuterRing,
                    {
                        transform: [{ scale }],
                        borderColor: buttonColor + '40',
                    },
                ]}
            >
                {/* Pulsing Outer Glow */}
                {isActive && (
                    <Animated.View
                        style={[
                            styles.ignitionGlow,
                            {
                                opacity: glowOpacity,
                                backgroundColor: buttonColor,
                                shadowColor: buttonColor,
                            },
                        ]}
                    />
                )}

                <Pressable
                    onPressIn={handlePressIn}
                    onPressOut={handlePressOut}
                    style={styles.ignitionBezel}
                >
                    {/* Colored dome plunger */}
                    <View style={[styles.ignitionPlunger, { backgroundColor: buttonColor }]}>
                        {/* Top specular highlight representing physical plastic dome */}
                        <View style={styles.domedHighlight} />

                        <Ionicons name={iconName} size={22} color="#FFFFFF" />
                    </View>
                </Pressable>
            </Animated.View>

            <Text style={styles.ignitionSubLabel}>{label}</Text>
        </View>
    );
};

// ─── Heavy Hazard Button (Skip) ──────────────────────────────────────────────
interface HazardButtonProps {
    disabled: boolean;
    onPress: () => void;
}

const HazardButton: React.FC<HazardButtonProps> = ({ disabled, onPress }) => {
    const pressAnim = useRef(new Animated.Value(0)).current;

    const handlePressIn = () => {
        if (disabled) return;
        HapticService.buttonPress();
        Animated.timing(pressAnim, {
            toValue: 4,
            duration: 80,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        if (disabled) return;
        Animated.timing(pressAnim, {
            toValue: 0,
            duration: 100,
            useNativeDriver: true,
        }).start(() => {
            onPress();
        });
    };

    return (
        <View style={[styles.controlCol, disabled && styles.disabledControl]}>
            <Text style={styles.industrialLabel}>SKIP ROUND</Text>

            <View style={styles.hazardContainer}>
                <Animated.View
                    style={[
                        styles.hazardButtonWrapper,
                        {
                            transform: [{ translateY: pressAnim }],
                        },
                    ]}
                >
                    <Pressable
                        onPressIn={handlePressIn}
                        onPressOut={handlePressOut}
                        disabled={disabled}
                        style={styles.hazardButton}
                    >
                        {/* Hazard stripes background */}
                        <View style={styles.hazardStripes}>
                            <View style={styles.stripe} />
                            <View style={styles.stripe} />
                            <View style={styles.stripe} />
                            <View style={styles.stripe} />
                        </View>

                        {/* Button Cap */}
                        <View style={styles.hazardCap}>
                            <Ionicons name="play-skip-forward" size={16} color="#000000" />
                        </View>
                    </Pressable>
                </Animated.View>
                {/* 3D button side shadow depth */}
                <View style={styles.hazardUnderlay} />
            </View>

            <Text style={styles.switchSubLabel}>PRESS EJECT</Text>
        </View>
    );
};

// ─── Main Component ──────────────────────────────────────────────────────────
export const TimerControls: React.FC<TimerControlsProps> = React.memo(({
    status,
    onStart,
    onPause,
    onResume,
    onReset,
    onSkipRound,
}) => {
    const isIdle = status === 'idle';
    const isFinished = status === 'finished';
    const isPaused = status === 'paused';
    const isActive = !isIdle && !isFinished && !isPaused;

    const handlePrimary = () => {
        if (isIdle || isFinished) {
            onStart();
        } else if (isPaused) {
            onResume();
        } else {
            onPause();
        }
    };

    const PANEL_WIDTH = SCREEN_WIDTH;

    return (
        <View style={[styles.dashboardPanel, { width: PANEL_WIDTH }]}>
            {/* Dashboard grid */}
            <View style={styles.controlsRow}>
                {/* Left: Momentary Reset Toggle Switch */}
                <ToggleSwitch disabled={isIdle} onPress={onReset} />

                {/* Center: Domed Start/Pause Ignition Plunger */}
                <IgnitionButton status={status} onPress={handlePrimary} />

                {/* Right: Skip Round Warning Plunger */}
                <HazardButton disabled={isIdle || isFinished} onPress={onSkipRound} />
            </View>
        </View>
    );
});

const styles = StyleSheet.create({
    dashboardPanel: {
        backgroundColor: '#1E1F22',
        borderRadius: 0,
        borderWidth: 0,
        paddingVertical: 10,
        paddingHorizontal: 16,
        position: 'relative',
    },
    // Rivets
    rivet: {
        position: 'absolute',
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#5C5E66',
        borderWidth: 1,
        borderColor: '#38393F',
        alignItems: 'center',
        justifyContent: 'center',
    },
    rivetSlot: {
        width: 4,
        height: 1,
        backgroundColor: '#26272B',
        transform: [{ rotate: '-45deg' }],
    },
    rivetTL: { top: 4, left: 4 },
    rivetTR: { top: 4, right: 4 },
    rivetBL: { bottom: 4, left: 4 },
    rivetBR: { bottom: 4, right: 4 },

    controlsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        width: '100%',
    },
    controlCol: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    disabledControl: {
        opacity: 0.3,
    },
    industrialLabel: {
        fontSize: 8,
        fontWeight: 'bold',
        color: '#A1A1AA',
        letterSpacing: 1,
        fontFamily: 'monospace',
    },

    // Toggle Switch (Reset) Styling
    switchPlate: {
        width: 50,
        height: 66,
        backgroundColor: '#121315',
        borderRadius: 6,
        borderWidth: 1.5,
        borderColor: '#2D2E33',
        alignItems: 'center',
        justifyContent: 'center',
    },
    switchSlot: {
        width: 14,
        height: 50,
        backgroundColor: '#090A0B',
        borderRadius: 7,
        borderWidth: 1,
        borderColor: '#1D1E22',
        position: 'relative',
        alignItems: 'center',
    },
    switchTick: {
        position: 'absolute',
        width: 6,
        height: 1.5,
        backgroundColor: '#3E4047',
    },
    switchLever: {
        position: 'absolute',
        top: 2,
        width: 12,
        height: 28,
        borderRadius: 6,
        backgroundColor: '#7F818A',
        borderWidth: 1,
        borderColor: '#B0B2BD',
        alignItems: 'center',
        justifyContent: 'center',
        // Lever 3D Shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 3,
        elevation: 4,
    },
    leverTip: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#D1D3DC',
        top: -4,
    },
    switchSubLabel: {
        fontSize: 7,
        fontWeight: 'bold',
        color: '#52525B',
        letterSpacing: 0.5,
        fontFamily: 'monospace',
    },

    // Ignition Plunger (Start/Pause) Styling
    ignitionLabel: {
        fontSize: 8,
        fontWeight: 'bold',
        color: '#FFFFFF',
        letterSpacing: 1.5,
        fontFamily: 'monospace',
    },
    ignitionOuterRing: {
        width: 64,
        height: 64,
        borderRadius: 32,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    ignitionGlow: {
        position: 'absolute',
        width: 64,
        height: 64,
        borderRadius: 32,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 10,
        elevation: 8,
    },
    ignitionBezel: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#0F1012',
        borderWidth: 3,
        borderColor: '#2D2E33',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.5,
        shadowRadius: 4,
        elevation: 4,
    },
    ignitionPlunger: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
    },
    domedHighlight: {
        position: 'absolute',
        top: 2,
        left: 6,
        width: 32,
        height: 12,
        borderRadius: 6,
        backgroundColor: 'rgba(255, 255, 255, 0.25)',
    },
    ignitionSubLabel: {
        fontSize: 7,
        fontWeight: 'bold',
        color: '#A1A1AA',
        letterSpacing: 1,
        fontFamily: 'monospace',
    },

    // Hazard Button (Skip) Styling
    hazardContainer: {
        width: 58,
        height: 66,
        position: 'relative',
    },
    hazardButtonWrapper: {
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 2,
    },
    hazardButton: {
        width: 58,
        height: 56,
        borderRadius: 8,
        backgroundColor: '#EAB308', // Hazard Warning Yellow
        borderWidth: 2,
        borderColor: '#CA8A04',
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
    },
    hazardStripes: {
        ...StyleSheet.absoluteFillObject,
        flexDirection: 'row',
        opacity: 0.25,
        transform: [{ rotate: '45deg' }, { scale: 1.5 }],
    },
    stripe: {
        width: 8,
        height: 100,
        backgroundColor: '#000000',
        marginHorizontal: 4,
    },
    hazardCap: {
        width: 32,
        height: 32,
        borderRadius: 4,
        backgroundColor: '#FDE047',
        borderWidth: 1.5,
        borderColor: '#EAB308',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.3,
        shadowRadius: 1,
        elevation: 1,
    },
    hazardUnderlay: {
        position: 'absolute',
        bottom: 4,
        left: 0,
        width: 58,
        height: 56,
        backgroundColor: '#0F1012',
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#1E2024',
        zIndex: 1,
    },
});