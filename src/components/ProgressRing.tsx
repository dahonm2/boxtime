import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../theme/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ProgressRingProps {
    size: number;
    strokeWidth: number;
    progress: number; // 0 to 1
    color?: string;
    glowColor?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
    size,
    strokeWidth,
    progress,
    color = colors.primary,
    glowColor = colors.primaryGlow,
}) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const center = size / 2;
    
    // Use Animated.Value for the stroke dash offset
    const animatedProgress = useRef(new Animated.Value(progress)).current;

    useEffect(() => {
        const offset = circumference * (1 - Math.min(1, Math.max(0, progress)));
        Animated.timing(animatedProgress, {
            toValue: offset,
            duration: 150,
            easing: Easing.linear,
            useNativeDriver: true,
        }).start();
    }, [progress, circumference, animatedProgress]);

    return (
        <View style={[styles.container, { width: size, height: size }]}>
            <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
                {/* Background track */}
                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={colors.surfaceBorder}
                    strokeWidth={strokeWidth}
                    fill="transparent"
                />
                {/* Glow ring */}
                <AnimatedCircle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={glowColor}
                    strokeWidth={strokeWidth + 6}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={animatedProgress}
                    strokeLinecap="round"
                    opacity={0.4}
                />
                {/* Progress ring */}
                <AnimatedCircle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={color}
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={animatedProgress}
                    strokeLinecap="round"
                />
            </Svg>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
    },
});
