import { create } from 'zustand';
import { Preset, BUILT_IN_PRESETS } from '../types';
import { saveData, loadData, KEYS } from '../services/StorageService';

interface PresetsState {
    customPresets: Preset[];
    loaded: boolean;
    loadPresets: () => Promise<void>;
    addPreset: (preset: Preset) => Promise<void>;
    removePreset: (id: string) => Promise<void>;
    getAllPresets: () => Preset[];
}

export const usePresetsStore = create<PresetsState>((set, get) => ({
    customPresets: [],
    loaded: false,

    loadPresets: async () => {
        const saved = await loadData<Preset[]>(KEYS.PRESETS, []);
        set({ customPresets: saved, loaded: true });
    },

    addPreset: async (preset) => {
        const updated = [...get().customPresets, preset];
        set({ customPresets: updated });
        await saveData(KEYS.PRESETS, updated);
    },

    removePreset: async (id) => {
        const updated = get().customPresets.filter((p) => p.id !== id);
        set({ customPresets: updated });
        await saveData(KEYS.PRESETS, updated);
    },

    getAllPresets: () => {
        return [...BUILT_IN_PRESETS, ...get().customPresets];
    },
}));
