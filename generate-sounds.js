// Script to generate minimal placeholder audio files for the boxing timer app.
// Run: node generate-sounds.js

const fs = require('fs');
const path = require('path');

// Minimal WAV file generator (PCM, 16-bit, mono, 44100Hz)
function generateToneWav(frequency, durationMs, volume = 0.8) {
    const sampleRate = 44100;
    const numSamples = Math.floor(sampleRate * (durationMs / 1000));
    const numChannels = 1;
    const bitsPerSample = 16;
    const blockAlign = numChannels * (bitsPerSample / 8);
    const byteRate = sampleRate * blockAlign;
    const dataSize = numSamples * blockAlign;
    const headerSize = 44;
    const fileSize = headerSize + dataSize;

    const buffer = Buffer.alloc(fileSize);
    let offset = 0;

    // RIFF header
    buffer.write('RIFF', offset); offset += 4;
    buffer.writeUInt32LE(fileSize - 8, offset); offset += 4;
    buffer.write('WAVE', offset); offset += 4;

    // fmt chunk
    buffer.write('fmt ', offset); offset += 4;
    buffer.writeUInt32LE(16, offset); offset += 4; // chunk size
    buffer.writeUInt16LE(1, offset); offset += 2;  // PCM
    buffer.writeUInt16LE(numChannels, offset); offset += 2;
    buffer.writeUInt32LE(sampleRate, offset); offset += 4;
    buffer.writeUInt32LE(byteRate, offset); offset += 4;
    buffer.writeUInt16LE(blockAlign, offset); offset += 2;
    buffer.writeUInt16LE(bitsPerSample, offset); offset += 2;

    // data chunk
    buffer.write('data', offset); offset += 4;
    buffer.writeUInt32LE(dataSize, offset); offset += 4;

    // Generate samples with attack/decay envelope
    const attackSamples = Math.min(Math.floor(sampleRate * 0.01), numSamples);
    const decaySamples = Math.min(Math.floor(sampleRate * 0.3), numSamples);
    const decayStart = numSamples - decaySamples;

    for (let i = 0; i < numSamples; i++) {
        let envelope = volume;
        if (i < attackSamples) {
            envelope = volume * (i / attackSamples);
        } else if (i > decayStart) {
            envelope = volume * (1 - (i - decayStart) / decaySamples);
        }

        // Mix two frequencies for a bell-like sound
        const t = i / sampleRate;
        let sample = Math.sin(2 * Math.PI * frequency * t) * 0.6;
        sample += Math.sin(2 * Math.PI * frequency * 2.5 * t) * 0.25;
        sample += Math.sin(2 * Math.PI * frequency * 4 * t) * 0.15;

        // Apply exponential decay for metallic bell sound
        const expDecay = Math.exp(-3 * t);
        sample *= envelope * expDecay;

        const intSample = Math.max(-32768, Math.min(32767, Math.floor(sample * 32767)));
        buffer.writeInt16LE(intSample, offset);
        offset += 2;
    }

    return buffer;
}

// Generate bell sound (classic boxing bell — ~800Hz, 1.5 seconds with resonance)
const bellBuffer = generateToneWav(800, 1500, 0.9);
const bellPath = path.join(__dirname, 'assets', 'sounds', 'bell.wav');
fs.writeFileSync(bellPath, bellBuffer);
console.log('Generated bell.wav (' + bellBuffer.length + ' bytes)');

// Generate warning beep (higher pitch, shorter — ~1200Hz, 300ms)
const warningBuffer = generateToneWav(1200, 400, 0.7);
const warningPath = path.join(__dirname, 'assets', 'sounds', 'warning.wav');
fs.writeFileSync(warningPath, warningBuffer);
console.log('Generated warning.wav (' + warningBuffer.length + ' bytes)');

console.log('Done! Audio files generated in assets/sounds/');
