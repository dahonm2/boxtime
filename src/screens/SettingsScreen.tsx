import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import Slider from '@react-native-community/slider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingRow } from '../components/SettingRow';
import { AudioService } from '../services/AudioService';
import { HapticService } from '../services/HapticService';
import { saveData, loadData, KEYS } from '../services/StorageService';
import { useStatsStore } from '../stores/useStatsStore';
import { colors, fonts, spacing } from '../theme/theme';

interface AppSettings {
    volume: number;
    hapticsEnabled: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
    volume: 1.0,
    hapticsEnabled: true,
};

// ─── Modular Section Panel with Rivets ───────────────────────────────────────
const SettingsSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <View style={styles.sectionCard}>
            {/* Corner Rivets */}
            <View style={[styles.rivet, styles.rivetTL]}><View style={styles.rivetSlot} /></View>
            <View style={[styles.rivet, styles.rivetTR]}><View style={styles.rivetSlot} /></View>
            <View style={[styles.rivet, styles.rivetBL]}><View style={styles.rivetSlot} /></View>
            <View style={[styles.rivet, styles.rivetBR]}><View style={styles.rivetSlot} /></View>
            
            {children}
        </View>
    </View>
);

export const SettingsScreen: React.FC = () => {
    const insets = useSafeAreaInsets();
    const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

    useEffect(() => {
        loadData<AppSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS).then(setSettings);
    }, []);

    const updateSetting = async <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
        const updated = { ...settings, [key]: value };
        setSettings(updated);
        await saveData(KEYS.SETTINGS, updated);

        if (key === 'volume') {
            AudioService.setVolume(value as number);
        } else if (key === 'hapticsEnabled') {
            HapticService.setEnabled(value as boolean);
        }
    };

    const handleClearStats = () => {
        Alert.alert(
            'Clear All Stats',
            'This will permanently delete all your training history. This cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear',
                    style: 'destructive',
                    onPress: async () => {
                        await saveData(KEYS.STATS, []);
                        useStatsStore.setState({ sessions: [] });
                    },
                },
            ]
        );
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <Text style={styles.title}>SYSTEM CONFIG</Text>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Audio Section */}
                <SettingsSection title="AUDIO FEEDBACK">
                    <SettingRow
                        icon="volume-high"
                        label="Master Volume"
                        value={`${Math.round(settings.volume * 100)}%`}
                    >
                        <View style={styles.sliderContainer}>
                            <Slider
                                style={styles.slider}
                                minimumValue={0}
                                maximumValue={1}
                                value={settings.volume}
                                onSlidingComplete={(val: number) => updateSetting('volume', val)}
                                minimumTrackTintColor="#EF4444" // red glow track
                                maximumTrackTintColor="#121316"
                                thumbTintColor="#C59E5F" // brass thumb
                            />
                        </View>
                    </SettingRow>
                    <SettingRow
                        icon="musical-notes"
                        label="Test Alert Bell"
                        onPress={() => AudioService.playBell()}
                    />
                </SettingsSection>

                {/* Haptics Section */}
                <SettingsSection title="TACTILE ENGINE">
                    <SettingRow
                        icon="phone-portrait"
                        label="Haptic Engine"
                        isSwitch
                        switchValue={settings.hapticsEnabled}
                        onSwitchChange={(val) => updateSetting('hapticsEnabled', val)}
                    />
                </SettingsSection>

                {/* Data Section */}
                <SettingsSection title="MEMORY CORE">
                    <SettingRow
                        icon="trash"
                        label="Purge Memory Logs"
                        onPress={handleClearStats}
                    />
                </SettingsSection>

                {/* About Section */}
                <SettingsSection title="SYSTEM INFO">
                    <SettingRow
                        icon="information-circle"
                        label="Firmware Version"
                        value="1.0.0"
                    />
                    <SettingRow
                        icon="code-slash"
                        label="Core Architecture"
                        value="REACT NATIVE"
                    />
                </SettingsSection>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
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
    scrollContent: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: spacing.xxl,
        gap: spacing.lg,
    },
    section: {
        gap: spacing.sm,
    },
    sectionTitle: {
        fontFamily: 'monospace',
        fontSize: 10,
        fontWeight: 'bold',
        color: '#C59E5F', // Heritage Gold/Brass for section headings
        paddingHorizontal: spacing.xs,
        letterSpacing: 1.5,
    },
    sectionCard: {
        backgroundColor: '#121316',
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#C59E5F',
        overflow: 'hidden',
        position: 'relative',
        paddingVertical: 4,
        // Metallic Panel Bevel
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 5,
        elevation: 5,
    },
    // Rivets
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

    sliderContainer: {
        width: 100,
    },
    slider: {
        width: 100,
        height: 30,
    },
});
