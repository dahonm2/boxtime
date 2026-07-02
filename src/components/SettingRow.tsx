import React from 'react';
import { View, Text, Switch, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, spacing } from '../theme/theme';

interface SettingRowProps {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value?: string;
    isSwitch?: boolean;
    switchValue?: boolean;
    onSwitchChange?: (value: boolean) => void;
    onPress?: () => void;
    children?: React.ReactNode;
}

export const SettingRow: React.FC<SettingRowProps> = ({
    icon,
    label,
    value,
    isSwitch,
    switchValue,
    onSwitchChange,
    onPress,
    children,
}) => {
    const Wrapper = onPress ? Pressable : View;

    return (
        <Wrapper
            onPress={onPress}
            style={styles.row}
        >
            <View style={styles.left}>
                <View style={styles.iconContainer}>
                    <Ionicons name={icon} size={18} color="#C59E5F" />
                </View>
                <Text style={styles.label}>{label.toUpperCase()}</Text>
            </View>
            <View style={styles.right}>
                {value && <Text style={styles.value}>{value}</Text>}
                {isSwitch && (
                    <Switch
                        value={switchValue}
                        onValueChange={onSwitchChange}
                        trackColor={{ false: '#2D2E33', true: '#EF4444' }}
                        thumbColor={switchValue ? '#FFFFFF' : '#7F818A'}
                    />
                )}
                {children}
                {onPress && !isSwitch && (
                    <Ionicons name="chevron-forward" size={16} color={colors.accent} />
                )}
            </View>
        </Wrapper>
    );
};

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: '#1E1F22',
    },
    left: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    iconContainer: {
        width: 32,
        height: 32,
        borderRadius: 4,
        backgroundColor: '#1E1F22',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#2D2E33',
    },
    label: {
        fontFamily: 'monospace',
        fontSize: 12,
        fontWeight: 'bold',
        color: '#F4F1EA',
    },
    right: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    value: {
        fontFamily: 'monospace',
        fontSize: 12,
        color: '#A1A1AA',
    },
});
