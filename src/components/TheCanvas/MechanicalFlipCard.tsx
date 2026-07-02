/**
 * MechanicalFlipCard.tsx — Tactile mechanical flip display for timer digits
 *
 * Implements a split flap-like animation:
 * - Divides the digit display card into top and bottom halves.
 * - Animates the top card folding down (rotateX) on second changes.
 * - Custom shadows, splits, and paper-textured feel matching a premium physical fight venue.
 */

import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Text, Animated } from 'react-native';
import { COLORS } from './TheCanvasConfig';

interface MechanicalFlipCardProps {
    value: string;
    isCritical: boolean;
    isRest: boolean;
}

export const MechanicalFlipCard: React.FC<MechanicalFlipCardProps> = React.memo(({
    value,
    isCritical,
    isRest,
}) => {
    const [displayVal, setDisplayVal] = useState(value);
    const [nextVal, setNextVal] = useState(value);
    const flipAnim = useRef(new Animated.Value(0)).current;

    // Trigger flip animation when value changes
    useEffect(() => {
        if (value !== nextVal) {
            setNextVal(value);
            // Animate top flap folding down
            Animated.timing(flipAnim, {
                toValue: 1,
                duration: 250,
                useNativeDriver: true,
            }).start(() => {
                setDisplayVal(value);
                flipAnim.setValue(0);
            });
        }
    }, [value, nextVal]);

    const rotateX = flipAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '90deg'],
    });

    const textColor = isCritical
        ? COLORS.textRed
        : isRest
        ? COLORS.textRest
        : COLORS.textDark;

    return (
        <View style={styles.cardContainer}>
            {/* Background card with next value */}
            <View style={styles.backgroundCard}>
                {/* Top Half of Next Value */}
                <View style={[styles.halfCard, styles.topHalf]}>
                    <Text style={[styles.digitText, { color: textColor }, styles.topTextOffset]}>{nextVal}</Text>
                </View>
                {/* Bottom Half of Current Value */}
                <View style={[styles.halfCard, styles.bottomHalf]}>
                    <Text style={[styles.digitText, { color: textColor }, styles.bottomTextOffset]}>{displayVal}</Text>
                </View>
            </View>

            {/* Flipping foreground card */}
            <Animated.View
                style={[
                    styles.flippingCard,
                    {
                        transform: [
                            { perspective: 200 },
                            { rotateX: rotateX },
                        ],
                    },
                ]}
            >
                <View style={[styles.halfCard, styles.topHalf]}>
                    <Text style={[styles.digitText, { color: textColor }, styles.topTextOffset]}>{displayVal}</Text>
                </View>
            </Animated.View>

            {/* Middle split seam divider */}
            <View style={styles.splitSeam} />
        </View>
    );
});

const CARD_WIDTH = 130;
const CARD_HEIGHT = 90;

const styles = StyleSheet.create({
    cardContainer: {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        backgroundColor: '#E6E4DD',
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 1.5,
        borderColor: '#C2BEB4',
        // Shadow offset
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 5,
        elevation: 4,
    },
    backgroundCard: {
        ...StyleSheet.absoluteFillObject,
    },
    flippingCard: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: CARD_HEIGHT / 2,
        backgroundColor: '#E6E4DD',
        backfaceVisibility: 'hidden',
        borderBottomWidth: 0.5,
        borderBottomColor: '#B6B2A8',
    },
    halfCard: {
        width: '100%',
        height: CARD_HEIGHT / 2,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
    },
    topHalf: {
        backgroundColor: '#ECEAE3',
        borderBottomWidth: 0.5,
        borderBottomColor: '#CAC6BC',
    },
    bottomHalf: {
        backgroundColor: '#E0DDD5',
        position: 'absolute',
        bottom: 0,
    },
    digitText: {
        fontSize: 66,
        fontWeight: '900',
        fontFamily: 'monospace',
        textAlign: 'center',
    },
    topTextOffset: {
        lineHeight: CARD_HEIGHT,
        transform: [{ translateY: 10 }],
    },
    bottomTextOffset: {
        lineHeight: CARD_HEIGHT,
        transform: [{ translateY: -CARD_HEIGHT / 2 + 10 }],
    },
    splitSeam: {
        position: 'absolute',
        top: CARD_HEIGHT / 2 - 0.75,
        left: 0,
        right: 0,
        height: 1.5,
        backgroundColor: '#5C5851',
        opacity: 0.75,
    },
});
