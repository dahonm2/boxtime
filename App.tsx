import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { AppNavigator } from './src/navigation/AppNavigator';
import { AudioService } from './src/services/AudioService';
import { HapticService } from './src/services/HapticService';
import { loadData, KEYS } from './src/services/StorageService';
import { usePresetsStore } from './src/stores/usePresetsStore';
import { useStatsStore } from './src/stores/useStatsStore';
import { colors } from './src/theme/theme';

interface AppSettings {
    volume: number;
    hapticsEnabled: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
    volume: 1.0,
    hapticsEnabled: true,
};

export default function App() {
    const [ready, setReady] = useState(false);

    useEffect(() => {
        async function bootstrap() {
            // 1. Initialize audio engine
            await AudioService.init();

            // 2. Restore saved settings and apply to services
            const settings = await loadData<AppSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
            await AudioService.setVolume(settings.volume);
            HapticService.setEnabled(settings.hapticsEnabled);

            // 3. Hydrate presets and stats stores eagerly
            await Promise.all([
                usePresetsStore.getState().loadPresets(),
                useStatsStore.getState().loadStats(),
            ]);

            setReady(true);
        }

        bootstrap();

        return () => {
            AudioService.cleanup();
        };
    }, []);

    if (!ready) {
        // Keep showing splash screen while bootstrapping
        return null;
    }

    return (
        <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
            <NavigationContainer
                theme={{
                    dark: true,
                    colors: {
                        primary: colors.primary,
                        background: colors.background,
                        card: colors.surface,
                        text: colors.text,
                        border: colors.surfaceBorder,
                        notification: colors.primary,
                    },
                    fonts: {
                        regular: { fontFamily: 'System', fontWeight: '400' },
                        medium: { fontFamily: 'System', fontWeight: '500' },
                        bold: { fontFamily: 'System', fontWeight: '700' },
                        heavy: { fontFamily: 'System', fontWeight: '800' },
                    },
                }}
            >
                <StatusBar style="light" />
                <AppNavigator />
            </NavigationContainer>
        </GestureHandlerRootView>
    );
}
