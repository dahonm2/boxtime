import React, { useRef } from 'react';
import { Pressable, StyleSheet, ViewStyle, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, borderRadius } from '../theme/theme';
import { HapticService } from '../services/HapticService';

interface ControlButtonProps {
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    size?: number;
    color?: string;
    bgColor?: string;
    style?: ViewStyle;
    disabled?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const ControlButton: React.FC<ControlButtonProps> = ({
    icon,
    onPress,
    size = 56,
    color = colors.text,
    bgColor = colors.surfaceLight,
    style,
    disabled = false,
}) => {
    const scale = useRef(new Animated.Value(1)).current;

    const animatedStyle = {
        transform: [{ scale: scale }],
    };

    const handlePressIn = () => {
        Animated.spring(scale, {
            toValue: 0.88,
            friction: 5,
            tension: 100,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scale, {
            toValue: 1,
            friction: 5,
            tension: 100,
            useNativeDriver: true,
        }).start();
    };

    const handlePress = () => {
        HapticService.buttonPress();
        onPress();
    };

    return (
        <AnimatedPressable
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={disabled}
            style={[
                styles.button,
                {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: bgColor,
                    opacity: disabled ? 0.4 : 1,
                },
                animatedStyle,
                style,
            ]}
        >
            <Ionicons name={icon} size={size * 0.45} color={color} />
        </AnimatedPressable>
    );
};

const styles = StyleSheet.create({
    button: {
        alignItems: 'center',
        justifyContent: 'center',
    },
});
