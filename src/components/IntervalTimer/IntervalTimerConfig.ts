/**
 * IntervalTimerConfig.ts — Visual configuration for the premium Interval Timer
 *
 * Defines the complete color palette, sizing constants, and animation durations
 * for a HIIT / Boxing interval timer with a dark, premium aesthetic.
 */

import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Ring Dimensions ────────────────────────────────────────────────────────
export const RING_SIZE = Math.min(SCREEN_WIDTH * 0.78, 320);
export const RING_STROKE_WIDTH = 8;
export const RING_GLOW_STROKE_WIDTH = 14;
export const RING_TRACK_STROKE_WIDTH = 4;

// ─── Color Palette ──────────────────────────────────────────────────────────
export const INTERVAL_COLORS = {
    // Backgrounds
    background: '#0D0507',       // Near-black with warm oxblood undertone
    surface: '#1A0E10',          // Elevated dark surface
    surfaceElevated: '#261418',  // Cards and modals
    surfaceBorder: 'rgba(197, 158, 95, 0.15)',  // Subtle brass border

    // Phase Colors — Rich, saturated tones
    work: '#22C55E',             // Vivid emerald green — "GO"
    workGlow: 'rgba(34, 197, 94, 0.35)',
    workDim: 'rgba(34, 197, 94, 0.08)',
    workSurface: 'rgba(34, 197, 94, 0.06)',

    rest: '#F97316',             // Warm orange — "REST"
    restGlow: 'rgba(249, 115, 22, 0.35)',
    restDim: 'rgba(249, 115, 22, 0.08)',
    restSurface: 'rgba(249, 115, 22, 0.06)',

    warmup: '#C59E5F',           // Antique brass / gold — "WARMUP"
    warmupGlow: 'rgba(197, 158, 95, 0.35)',
    warmupDim: 'rgba(197, 158, 95, 0.08)',

    warning: '#EF4444',          // Danger red — final countdown
    warningGlow: 'rgba(239, 68, 68, 0.45)',

    finished: '#6B7280',         // Muted gray — done
    finishedGlow: 'rgba(107, 114, 128, 0.2)',

    idle: '#C59E5F',             // Heritage brass for idle state
    idleGlow: 'rgba(197, 158, 95, 0.2)',

    // Accent
    accent: '#3B82F6',           // Electric blue for interactive elements
    accentGlow: 'rgba(59, 130, 246, 0.3)',

    // Text
    textPrimary: '#FFFFFF',
    textSecondary: '#A1A1AA',
    textTertiary: '#52525B',
    textMuted: '#71717A',

    // Button colors
    buttonPrimary: '#22C55E',
    buttonPrimaryPressed: '#16A34A',
    buttonSecondary: '#1E1E24',
    buttonSecondaryBorder: 'rgba(255,255,255,0.08)',
    buttonDanger: '#EF4444',

    // Track
    ringTrack: 'rgba(255, 255, 255, 0.04)',
    ringTrackBorder: 'rgba(255, 255, 255, 0.06)',
} as const;

// ─── Animation Durations ────────────────────────────────────────────────────
export const ANIM = {
    phaseTransition: 600,
    pulseInterval: 1200,
    ringUpdate: 120,
    buttonPress: 80,
    buttonRelease: 200,
    fadeIn: 400,
    fadeOut: 300,
    scalePhaseChange: 350,
    warningPulse: 500,
} as const;

// ─── Phase Labels ───────────────────────────────────────────────────────────
export const PHASE_LABELS: Record<string, string> = {
    idle: 'READY TO FIGHT',
    warmup: 'WARM UP',
    running: 'WORK',
    rest: 'REST',
    paused: 'PAUSED',
    finished: 'COMPLETE',
} as const;

// ─── Helper to get phase color ──────────────────────────────────────────────
export function getPhaseColor(status: string): string {
    switch (status) {
        case 'running': return INTERVAL_COLORS.work;
        case 'rest': return INTERVAL_COLORS.rest;
        case 'warmup': return INTERVAL_COLORS.warmup;
        case 'finished': return INTERVAL_COLORS.finished;
        case 'paused': return INTERVAL_COLORS.warmup;
        default: return INTERVAL_COLORS.idle;
    }
}

export function getPhaseGlow(status: string): string {
    switch (status) {
        case 'running': return INTERVAL_COLORS.workGlow;
        case 'rest': return INTERVAL_COLORS.restGlow;
        case 'warmup': return INTERVAL_COLORS.warmupGlow;
        case 'finished': return INTERVAL_COLORS.finishedGlow;
        case 'paused': return INTERVAL_COLORS.warmupGlow;
        default: return INTERVAL_COLORS.idleGlow;
    }
}

export function getPhaseSurface(status: string): string {
    switch (status) {
        case 'running': return INTERVAL_COLORS.workSurface;
        case 'rest': return INTERVAL_COLORS.restSurface;
        default: return 'transparent';
    }
}
