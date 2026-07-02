import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
    PRESETS: '@boxing_timer_presets',
    STATS: '@boxing_timer_stats',
    SETTINGS: '@boxing_timer_settings',
};

export async function saveData<T>(key: string, data: T): Promise<void> {
    try {
        await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.warn('[StorageService] Failed to save:', key, e);
    }
}

export async function loadData<T>(key: string, fallback: T): Promise<T> {
    try {
        const raw = await AsyncStorage.getItem(key);
        if (raw === null) return fallback;
        return JSON.parse(raw) as T;
    } catch (e) {
        console.warn('[StorageService] Failed to load:', key, e);
        return fallback;
    }
}

export async function removeData(key: string): Promise<void> {
    try {
        await AsyncStorage.removeItem(key);
    } catch (e) {
        console.warn('[StorageService] Failed to remove:', key, e);
    }
}

export { KEYS };
