import * as Haptics from 'expo-haptics';

class HapticServiceClass {
    private enabled: boolean = true;

    setEnabled(value: boolean): void {
        this.enabled = value;
    }

    isEnabled(): boolean {
        return this.enabled;
    }

    async roundStart(): Promise<void> {
        if (!this.enabled) return;
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        } catch (e) {
            // Haptics not available — silently ignore
        }
    }

    async warning(): Promise<void> {
        if (!this.enabled) return;
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        } catch (e) { }
    }

    async tick(): Promise<void> {
        if (!this.enabled) return;
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch (e) { }
    }

    async finished(): Promise<void> {
        if (!this.enabled) return;
        try {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (e) { }
    }

    async buttonPress(): Promise<void> {
        if (!this.enabled) return;
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch (e) { }
    }
}

export const HapticService = new HapticServiceClass();
