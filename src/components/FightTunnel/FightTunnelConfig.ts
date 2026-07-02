/**
 * FightTunnelConfig.ts — Visual parameters and constants for THE FIGHT TUNNEL timer
 */

export const TUNNEL_SIZE = 360;
export const VANISHING_POINT = { x: 180, y: 180 };
export const PORTAL_BASE_WIDTH = 120;
export const PORTAL_BASE_HEIGHT = 90;
export const PORTAL_CORNER_CUT = 18;

export const COLORS = {
    background: '#1A080A',
    
    // Normal Round State (Cream)
    portalStrokeActive: 'rgba(245, 239, 235, 0.45)',
    portalGlowActive: 'rgba(245, 239, 235, 0.12)',
    streakActive: 'rgba(245, 239, 235, 0.75)',

    // Rest State (Antique Brass)
    portalStrokeRest: 'rgba(197, 158, 95, 0.45)',
    portalGlowRest: 'rgba(197, 158, 95, 0.12)',
    streakRest: 'rgba(197, 158, 95, 0.75)',

    // Warning State (Last 30s - Warm Amber/Gold)
    portalStrokeWarning: 'rgba(212, 157, 79, 0.55)',
    portalGlowWarning: 'rgba(212, 157, 79, 0.15)',
    streakWarning: 'rgba(212, 157, 79, 0.85)',

    // Critical State (Last 10s - Oxblood Red alert)
    portalStrokeCritical: 'rgba(133, 41, 52, 0.75)',
    portalGlowCritical: 'rgba(133, 41, 52, 0.25)',
    streakCritical: 'rgba(133, 41, 52, 0.95)',

    // Light highlights
    spark: '#F5EFEB',
    textMain: '#F5EFEB',
    textGlow: 'rgba(245, 239, 235, 0.3)',
};

// Returns tunnel loop speed (duration in ms) based on time remaining
export function getTunnelLoopDuration(
    status: string,
    timeRemaining: number,
    isPaused: boolean
): number {
    if (isPaused) return 9999999;
    if (status === 'rest') return 3000; // Calm float
    if (status === 'warmup') return 2000;
    
    if (timeRemaining <= 3) return 250;      // Hyper speed
    if (timeRemaining <= 10) return 450;     // Alarm speed
    if (timeRemaining <= 30) return 900;     // Accelerated speed
    return 1600;                             // Standard speed
}
