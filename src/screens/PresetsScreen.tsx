import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Alert, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { PresetCard } from '../components/PresetCard';
import { ControlButton } from '../components/ControlButton';
import { CustomSetupScreen } from './CustomSetupScreen';
import { usePresetsStore } from '../stores/usePresetsStore';
import { useTimerStore } from '../stores/useTimerStore';
import { Preset, BUILT_IN_PRESETS } from '../types';
import { colors, fonts, spacing } from '../theme/theme';

export const PresetsScreen: React.FC = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const { customPresets, loadPresets, removePreset, loaded } = usePresetsStore();
    const setConfig = useTimerStore((s) => s.setConfig);
    const timerStatus = useTimerStore((s) => s.status);
    const [setupVisible, setSetupVisible] = useState(false);

    useEffect(() => {
        if (!loaded) loadPresets();
    }, [loaded, loadPresets]);

    const allPresets = [...BUILT_IN_PRESETS, ...customPresets];

    const handleSelect = (preset: Preset) => {
        if (timerStatus !== 'idle' && timerStatus !== 'finished') {
            Alert.alert(
                'Timer Active',
                'Reset the timer before changing presets.',
                [{ text: 'OK' }]
            );
            return;
        }
        setConfig(preset.config, preset.name);
        navigation.navigate('Timer');
    };

    const handleLongPress = (preset: Preset) => {
        if (!preset.isCustom) return;
        Alert.alert(
            'Delete Preset',
            `Delete "${preset.name}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => removePreset(preset.id) },
            ]
        );
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <Text style={styles.title}>Presets</Text>
                <ControlButton
                    icon="add"
                    onPress={() => setSetupVisible(true)}
                    size={40}
                    bgColor={colors.surfaceLight}
                />
            </View>

            <FlatList
                data={allPresets}
                keyExtractor={(item) => item.id}
                numColumns={2}
                contentContainerStyle={styles.listContent}
                columnWrapperStyle={styles.row}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <PresetCard
                        preset={item}
                        onPress={handleSelect}
                        onLongPress={handleLongPress}
                    />
                )}
                ListEmptyComponent={
                    <Text style={styles.empty}>No presets yet. Tap + to create one.</Text>
                }
            />

            <Modal
                visible={setupVisible}
                animationType="slide"
                presentationStyle="fullScreen"
                onRequestClose={() => setSetupVisible(false)}
            >
                <CustomSetupScreen isModal onClose={() => setSetupVisible(false)} />
            </Modal>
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
    },
    title: {
        ...fonts.heading,
        color: colors.text,
    },
    listContent: {
        padding: spacing.md,
        gap: spacing.md,
    },
    row: {
        gap: spacing.md,
    },
    empty: {
        ...fonts.body,
        color: colors.textSecondary,
        textAlign: 'center',
        marginTop: spacing.xxl,
    },
});
