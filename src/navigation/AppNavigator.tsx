import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { HomeScreen } from '../screens/HomeScreen';
import { PresetsScreen } from '../screens/PresetsScreen';
import { CustomSetupScreen } from '../screens/CustomSetupScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { colors, fonts } from '../theme/theme';

const Tab = createBottomTabNavigator();

const TAB_ICONS: Record<string, { focused: keyof typeof Ionicons.glyphMap; unfocused: keyof typeof Ionicons.glyphMap }> = {
    Timer: { focused: 'timer', unfocused: 'timer-outline' },
    Presets: { focused: 'grid', unfocused: 'grid-outline' },
    Stats: { focused: 'stats-chart', unfocused: 'stats-chart-outline' },
    Settings: { focused: 'settings', unfocused: 'settings-outline' },
};

export const AppNavigator: React.FC = () => {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: colors.surfaceLight,
                    borderTopColor: colors.surfaceBorder,
                    borderTopWidth: 3,
                    height: 85,
                    paddingBottom: 20,
                    paddingTop: 8,
                },
                tabBarActiveTintColor: colors.accent,
                tabBarInactiveTintColor: colors.textTertiary,
                tabBarLabelStyle: {
                    fontSize: 9,
                    fontWeight: 'bold',
                    letterSpacing: 1,
                    fontFamily: 'monospace',
                    textTransform: 'uppercase',
                },
                tabBarIcon: ({ focused, color, size }) => {
                    const icons = TAB_ICONS[route.name];
                    const iconName = focused ? icons.focused : icons.unfocused;
                    return <Ionicons name={iconName} size={22} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Timer" component={HomeScreen} />
            <Tab.Screen name="Presets" component={PresetsScreen} />
            <Tab.Screen name="Stats" component={StatsScreen} />
            <Tab.Screen name="Settings" component={SettingsScreen} />
        </Tab.Navigator>
    );
};
