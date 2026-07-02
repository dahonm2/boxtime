import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';

class AudioServiceClass {
    private volume: number = 1.0;
    private bellSound: Audio.Sound | null = null;
    private warningSound: Audio.Sound | null = null;
    private initialized: boolean = false;
    private voiceEnabled: boolean = true;

    async init(): Promise<void> {
        if (this.initialized) return;
        try {
            // Configure audio mode for playback alongside other audio
            await Audio.setAudioModeAsync({
                playsInSilentModeIOS: true,
                staysActiveInBackground: true,
                shouldDuckAndroid: true,
            });

            // Pre-load sounds for instant playback
            const { sound: bell } = await Audio.Sound.createAsync(
                require('../../assets/sounds/bell.wav'),
                { volume: this.volume }
            );
            this.bellSound = bell;

            const { sound: warning } = await Audio.Sound.createAsync(
                require('../../assets/sounds/warning.wav'),
                { volume: this.volume }
            );
            this.warningSound = warning;

            this.initialized = true;
        } catch (e) {
            console.warn('[AudioService] Failed to initialize audio:', e);
        }
    }

    async playBell(): Promise<void> {
        try {
            if (!this.bellSound) {
                await this.init();
            }
            if (this.bellSound) {
                await this.bellSound.setPositionAsync(0);
                await this.bellSound.setVolumeAsync(this.volume);
                await this.bellSound.playAsync();
            }
        } catch (e) {
            console.warn('[AudioService] Failed to play bell:', e);
        }
    }

    async playWarning(): Promise<void> {
        try {
            if (!this.warningSound) {
                await this.init();
            }
            if (this.warningSound) {
                await this.warningSound.setPositionAsync(0);
                await this.warningSound.setVolumeAsync(this.volume);
                await this.warningSound.playAsync();
            }
        } catch (e) {
            console.warn('[AudioService] Failed to play warning:', e);
        }
    }

    // --- Voice Announcements ---

    private speak(text: string, delay: number = 600): void {
        if (!this.voiceEnabled) return;
        setTimeout(() => {
            Speech.speak(text, {
                language: 'en-US',
                pitch: 0.85,
                rate: 0.9,
            });
        }, delay);
    }

    async announceWarmup(): Promise<void> {
        this.speak('Warm up');
    }

    async announceFight(round?: number, totalRounds?: number): Promise<void> {
        const msg = round && totalRounds
            ? `Round ${round} of ${totalRounds}. Fight!`
            : 'Fight!';
        this.speak(msg);
    }

    async announceRest(): Promise<void> {
        this.speak('Rest');
    }

    async announceFinished(): Promise<void> {
        this.speak('Time! Good work.');
    }

    async announceWarningTime(): Promise<void> {
        this.speak('Ten seconds', 0);
    }

    setVoiceEnabled(enabled: boolean): void {
        this.voiceEnabled = enabled;
        if (!enabled) {
            Speech.stop();
        }
    }

    getVoiceEnabled(): boolean {
        return this.voiceEnabled;
    }

    async setVolume(vol: number): Promise<void> {
        this.volume = Math.max(0, Math.min(1, vol));
        try {
            if (this.bellSound) await this.bellSound.setVolumeAsync(this.volume);
            if (this.warningSound) await this.warningSound.setVolumeAsync(this.volume);
        } catch (e) {
            // Volume update is best-effort
        }
    }

    getVolume(): number {
        return this.volume;
    }

    async cleanup(): Promise<void> {
        try {
            Speech.stop();
            if (this.bellSound) {
                await this.bellSound.unloadAsync();
                this.bellSound = null;
            }
            if (this.warningSound) {
                await this.warningSound.unloadAsync();
                this.warningSound = null;
            }
            this.initialized = false;
        } catch (e) {
            console.warn('[AudioService] Failed to cleanup:', e);
        }
    }
}

export const AudioService = new AudioServiceClass();
