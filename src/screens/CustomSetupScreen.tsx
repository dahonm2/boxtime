import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { usePresetsStore } from '../stores/usePresetsStore';
import { useTimerStore } from '../stores/useTimerStore';
import { TimerConfig, Preset } from '../types';
import { colors, fonts, spacing, borderRadius } from '../theme/theme';
import { HapticService } from '../services/HapticService';

const ROUND_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const DURATION_OPTIONS = [15, 30, 60, 90, 120, 180, 240, 300]; // seconds
const REST_OPTIONS = [10, 15, 20, 30, 45, 60, 90, 120];
const WARMUP_OPTIONS = [0, 5, 10, 15, 20, 30];
const WARNING_OPTIONS = [0, 5, 10, 15, 20, 30];

const PRESET_COLORS = ['#EF4444', '#C59E5F', '#D49D4F', '#3B82F6', '#F4F1EA', '#A86B6D', '#2A2B30', '#C3B5A5'];

interface OptionSelectorProps {
    label: string;
    options: number[];
    selected: number;
    onSelect: (val: number) => void;
    formatOption: (val: number) => string;
}

const OptionSelector: React.FC<OptionSelectorProps> = ({ label, options, selected, onSelect, formatOption }) => (
    <View style={styles.selectorContainer}>
        <Text style={styles.selectorLabel}>{label}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.optionsRow}>
            {options.map((opt) => {
                const isSelected = opt === selected;
                return (
                    <Pressable
                        key={opt}
                        onPress={() => { HapticService.buttonPress(); onSelect(opt); }}
                        style={[
                            styles.optionPill,
                            isSelected && styles.optionPillSelected,
                        ]}
                    >
                        <Text style={[
                            styles.optionText,
                            isSelected && styles.optionTextSelected,
                        ]}>
                            {formatOption(opt)}
                        </Text>
                    </Pressable>
                );
            })}
        </ScrollView>
    </View>
);

const formatSeconds = (s: number): string => {
    if (s === 0) return 'OFF';
    if (s < 60) return `${s}S`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return rem > 0 ? `${m}:${rem.toString().padStart(2, '0')}` : `${m} MIN`;
};

interface CustomSetupProps {
    isModal?: boolean;
    onClose?: () => void;
}

export const CustomSetupScreen: React.FC<CustomSetupProps> = ({ isModal = false, onClose }) => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const addPreset = usePresetsStore((s) => s.addPreset);
    const setConfig = useTimerStore((s) => s.setConfig);

    const [rounds, setRounds] = useState(3);
    const [duration, setDuration] = useState(180);
    const [rest, setRest] = useState(60);
    const [warmup, setWarmup] = useState(10);
    const [warning, setWarning] = useState(10);
    const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);

    const handleStart = () => {
        const config: TimerConfig = {
            totalRounds: rounds,
            roundDuration: duration,
            restDuration: rest,
            warmupDuration: warmup,
            warningTime: warning,
        };
        setConfig(config, 'Custom Setup');
        if (isModal) {
            onClose?.();
        }
        navigation.navigate('Timer');
    };

    const handleSave = () => {
        const config: TimerConfig = {
            totalRounds: rounds,
            roundDuration: duration,
            restDuration: rest,
            warmupDuration: warmup,
            warningTime: warning,
        };

        const preset: Preset = {
            id: `custom_${Date.now()}`,
            name: `${rounds}X${formatSeconds(duration)}`,
            icon: 'barbell',
            color: selectedColor,
            config,
            isCustom: true,
        };

        addPreset(preset);
        Alert.alert('Saved!', `Preset "${preset.name}" saved.`, [
            {
                text: 'OK',
                onPress: () => {
                    if (isModal) {
                        onClose?.();
                    } else {
                        navigation.goBack();
                    }
                }
            },
        ]);
    };

    return (
        <View style={[styles.container, { paddingTop: isModal ? spacing.md : insets.top }]}>
            <View style={styles.header}>
                <Text style={styles.title}>COCKPIT SETUP</Text>
                {isModal && (
                    <Pressable
                        onPress={() => {
                            HapticService.buttonPress();
                            onClose?.();
                        }}
                        style={styles.closeButton}
                    >
                        <Ionicons name="close" size={24} color={colors.text} />
                    </Pressable>
                )}
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <OptionSelector
                    label="ROUND COUNT"
                    options={ROUND_OPTIONS}
                    selected={rounds}
                    onSelect={setRounds}
                    formatOption={(v) => `${v}`}
                />

                <OptionSelector
                    label="ROUND DURATION"
                    options={DURATION_OPTIONS}
                    selected={duration}
                    onSelect={setDuration}
                    formatOption={formatSeconds}
                />

                <OptionSelector
                    label="REST DURATION"
                    options={REST_OPTIONS}
                    selected={rest}
                    onSelect={setRest}
                    formatOption={formatSeconds}
                />

                <OptionSelector
                    label="WARM-UP TIMEOUT"
                    options={WARMUP_OPTIONS}
                    selected={warmup}
                    onSelect={setWarmup}
                    formatOption={formatSeconds}
                />

                <OptionSelector
                    label="WARNING ALARM POINT"
                    options={WARNING_OPTIONS}
                    selected={warning}
                    onSelect={setWarning}
                    formatOption={formatSeconds}
                />

                {/* Color Selector */}
                <View style={styles.selectorContainer}>
                    <Text style={styles.selectorLabel}>INDICATOR HUE</Text>
                    <View style={styles.colorRow}>
                        {PRESET_COLORS.map((c) => (
                            <Pressable
                                key={c}
                                onPress={() => setSelectedColor(c)}
                                style={[
                                    styles.colorDot,
                                    { backgroundColor: c },
                                    selectedColor === c && styles.colorDotSelected,
                                ]}
                            />
                        ))}
                    </View>
                </View>

                {/* Stamped Summary Plate */}
                <View style={styles.summaryCard}>
                    {/* Corner Rivets */}
                    <View style={[styles.rivet, styles.rivetTL]}><View style={styles.rivetSlot} /></View>
                    <View style={[styles.rivet, styles.rivetTR]}><View style={styles.rivetSlot} /></View>
                    <View style={[styles.rivet, styles.rivetBL]}><View style={styles.rivetSlot} /></View>
                    <View style={[styles.rivet, styles.rivetBR]}><View style={styles.rivetSlot} /></View>

                    <Text style={styles.summaryTitle}>SPECS SHEET</Text>
                    <Text style={styles.summaryText}>
                        {rounds} ROUNDS × {formatSeconds(duration)}
                    </Text>
                    <Text style={styles.summaryText}>
                        REST DURATION: {formatSeconds(rest)}
                    </Text>
                    {warmup > 0 && (
                        <Text style={styles.summaryText}>WARM-UP: {formatSeconds(warmup)}</Text>
                    )}
                    {warning > 0 && (
                        <Text style={styles.summaryText}>WARNING: {formatSeconds(warning)} BEFORE END</Text>
                    )}
                </View>
            </ScrollView>

            {/* Bottom Action Plungers */}
            <View style={styles.actions}>
                <Pressable style={styles.saveButton} onPress={handleSave}>
                    <View style={styles.buttonEdge}>
                        <Text style={styles.saveButtonText}>SAVE PRESET</Text>
                    </View>
                </Pressable>
                
                <Pressable style={styles.startButton} onPress={handleStart}>
                    <View style={styles.buttonEdgeStart}>
                        <Text style={styles.startButtonText}>LAUNCH TIMER</Text>
                    </View>
                </Pressable>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderBottomWidth: 2,
        borderBottomColor: '#1E1F22',
        marginBottom: spacing.xs,
    },
    title: {
        ...fonts.heading,
        color: colors.text,
    },
    closeButton: {
        padding: spacing.xs,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: spacing.xxl,
        gap: spacing.lg,
    },
    selectorContainer: {
        gap: spacing.sm,
    },
    selectorLabel: {
        ...fonts.label,
        color: '#A1A1AA',
        fontWeight: 'bold',
    },
    optionsRow: {
        paddingVertical: spacing.xs,
    },
    optionPill: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: 4,
        backgroundColor: '#1E1F22',
        borderWidth: 2,
        borderColor: '#2D2E33',
        marginRight: spacing.sm,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.4,
        shadowRadius: 2,
        elevation: 2,
    },
    optionPillSelected: {
        backgroundColor: '#C59E5F',
        borderColor: '#FFFFFF',
        shadowColor: '#C59E5F',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 6,
        elevation: 4,
    },
    optionText: {
        fontFamily: 'monospace',
        fontSize: 12,
        fontWeight: 'bold',
        color: '#A1A1AA',
    },
    optionTextSelected: {
        color: '#000000',
        fontWeight: '900',
    },
    colorRow: {
        flexDirection: 'row',
        gap: spacing.md,
        paddingVertical: spacing.sm,
    },
    colorDot: {
        width: 30,
        height: 30,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: '#2D2E33',
    },
    colorDotSelected: {
        borderColor: '#FFFFFF',
        shadowColor: '#FFFFFF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 4,
        elevation: 4,
    },
    summaryCard: {
        backgroundColor: '#121316',
        borderRadius: 8,
        padding: spacing.lg,
        borderWidth: 2,
        borderColor: '#C59E5F',
        position: 'relative',
        gap: spacing.xs,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 5,
        elevation: 5,
        marginTop: spacing.sm,
    },
    // Rivet Detail Styling
    rivet: {
        position: 'absolute',
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#5C5E66',
        borderWidth: 0.5,
        borderColor: '#38393F',
        alignItems: 'center',
        justifyContent: 'center',
    },
    rivetSlot: {
        width: 3,
        height: 0.5,
        backgroundColor: '#26272B',
        transform: [{ rotate: '-45deg' }],
    },
    rivetTL: { top: 4, left: 4 },
    rivetTR: { top: 4, right: 4 },
    rivetBL: { bottom: 4, left: 4 },
    rivetBR: { bottom: 4, right: 4 },

    summaryTitle: {
        fontFamily: 'monospace',
        fontSize: 13,
        fontWeight: 'bold',
        color: '#C59E5F',
        marginBottom: spacing.xs,
        letterSpacing: 1.5,
        textAlign: 'center',
    },
    summaryText: {
        fontFamily: 'monospace',
        fontSize: 11,
        color: '#F4F1EA',
        fontWeight: '600',
    },
    actions: {
        flexDirection: 'row',
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.lg,
        borderTopWidth: 2,
        borderTopColor: '#1E1F22',
        backgroundColor: '#121316',
    },
    saveButton: {
        flex: 1,
        height: 48,
        borderRadius: 6,
        backgroundColor: '#2A2B30',
        borderWidth: 2,
        borderColor: '#C59E5F',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.4,
        shadowRadius: 3,
        elevation: 4,
    },
    buttonEdge: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    saveButtonText: {
        fontFamily: 'monospace',
        fontSize: 12,
        fontWeight: 'bold',
        color: '#F4F1EA',
        letterSpacing: 1,
    },
    startButton: {
        flex: 1,
        height: 48,
        borderRadius: 6,
        backgroundColor: '#EF4444',
        borderWidth: 2,
        borderColor: '#B91C1C',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#EF4444',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.4,
        shadowRadius: 6,
        elevation: 4,
    },
    buttonEdgeStart: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    startButtonText: {
        fontFamily: 'monospace',
        fontSize: 12,
        fontWeight: 'bold',
        color: '#FFFFFF',
        letterSpacing: 1,
    },
});
