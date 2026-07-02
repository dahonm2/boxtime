/**
 * Fight Pulse — Energy Core Configuration
 * Central config for the entire energy core visual system.
 */

// ─── Cell Geometry ───────────────────────────────────────────
export const CELL_COUNT = 20; // Total energy cells in the stack
export const CELL_HEIGHT = 22;
export const CELL_GAP = 3;
export const CELL_WIDTH = 64;
export const CELL_BORDER_RADIUS = 4;
export const CORE_WIDTH = 80;

// ─── Colors ──────────────────────────────────────────────────
export const COLORS = {
    // Energy states
    energyFull: '#F5EFEB',        // Cream — full charge
    energyMid: '#D2C4A7',         // Muted Cream-Brass
    energyLow: '#C59E5F',         // Antique Brass — getting low
    energyCritical: '#852934',    // Oxblood — critical
    energyDepleted: '#2A0E12',    // Dark depleted oxblood shell — empty cell

    // Plasma / glow
    plasmaCore: '#F5EFEB',
    plasmaGlow: 'rgba(245, 239, 235, 0.35)',
    plasmaCritical: 'rgba(133, 41, 52, 0.4)',

    // Rest state
    restPlasma: '#6B7F9C',        // Muted Heritage Slate Blue
    restGlow: 'rgba(107, 127, 156, 0.3)',
    restCellFill: '#4E5D73',

    // Structural
    cellBorder: 'rgba(197, 158, 95, 0.2)', // Brass
    cellBorderHot: 'rgba(197, 158, 95, 0.4)',
    cellBorderCritical: 'rgba(133, 41, 52, 0.6)', // Oxblood
    crackLine: 'rgba(133, 41, 52, 0.7)',

    // Background / HUD
    hudBackground: '#1A080A',     // Deepest Dark Oxblood Black
    hudGrid: 'rgba(197, 158, 95, 0.04)',
    hudLine: 'rgba(197, 158, 95, 0.08)',
    hudText: 'rgba(197, 158, 95, 0.5)',
    hudTextBright: 'rgba(245, 239, 235, 0.9)',

    // Sparks
    sparkBright: '#F5EFEB',
    sparkYellow: '#D49D4F',
    sparkOrange: '#C59E5F',
    sparkRed: '#852934',

    // Warning streaks
    warningStreak: 'rgba(133, 41, 52, 0.6)',

    // Shockwave
    shockwave: 'rgba(197, 158, 95, 0.15)',
    shockwaveImpact: 'rgba(245, 239, 235, 0.3)',

    // Smoke / particles
    smokeLight: 'rgba(195, 181, 165, 0.15)',
    smokeDark: 'rgba(42, 14, 18, 0.3)',

    // Text
    countdownText: '#F5EFEB',
    roundText: '#C59E5F',         // Antique Brass
    phaseLabel: 'rgba(245, 239, 235, 0.6)',
};

// ─── Animation Timings ───────────────────────────────────────
export const TIMING = {
    // Per-second impact
    punchImpactDuration: 120,
    punchRecoverDuration: 280,
    shockwaveTravelMs: 400,

    // Warning phase
    warningVibrateCycle: 200,
    crackSpreadMs: 600,

    // Final countdown
    cellExplodeDuration: 300,
    countdownPulseDuration: 500,
    screenPulseDuration: 300,

    // Round transitions
    roundStartFlashDuration: 200,
    cellSlamDuration: 400,
    shockwaveExpandDuration: 600,
    smokeDissipateDuration: 1200,

    // Rest period
    rebuildCellDelay: 150, // stagger per cell
    rebuildCellDuration: 500,
    breathingCycleDuration: 3000,
    plasmaFillDuration: 800,

    // Freeze frame
    freezeFrameDuration: 200,
};

// ─── Thresholds ──────────────────────────────────────────────
export const THRESHOLDS = {
    warningSeconds: 10,
    criticalSeconds: 3,
    cellGlowStartPercent: 0.5, // cells start glowing hotter below 50% time
};

// ─── Helper: Get cell color based on position & remaining energy ─
export function getCellColor(
    cellIndex: number,
    activeCells: number,
    totalCells: number,
    isRest: boolean,
): string {
    if (isRest) return COLORS.restCellFill;
    if (cellIndex >= activeCells) return COLORS.energyDepleted;

    const energyRatio = activeCells / totalCells;
    if (energyRatio > 0.5) return COLORS.energyFull;
    if (energyRatio > 0.25) return COLORS.energyMid;
    if (energyRatio > 0.15) return COLORS.energyLow;
    return COLORS.energyCritical;
}

// ─── Helper: Get cell border color based on energy state ─────
export function getCellBorderColor(
    cellIndex: number,
    activeCells: number,
    totalCells: number,
    isRest: boolean,
): string {
    if (isRest) return COLORS.restGlow;
    if (cellIndex >= activeCells) return 'transparent';

    const energyRatio = activeCells / totalCells;
    if (energyRatio > 0.5) return COLORS.cellBorder;
    if (energyRatio > 0.15) return COLORS.cellBorderHot;
    return COLORS.cellBorderCritical;
}

// ─── Helper: Interpolate color between two hex colors ────────
export function lerpColor(a: string, b: string, t: number): string {
    const parseHex = (hex: string) => {
        const h = hex.replace('#', '');
        return [
            parseInt(h.substring(0, 2), 16),
            parseInt(h.substring(2, 4), 16),
            parseInt(h.substring(4, 6), 16),
        ];
    };
    const [ar, ag, ab] = parseHex(a);
    const [br, bg, bb] = parseHex(b);
    const r = Math.round(ar + (br - ar) * t);
    const g = Math.round(ag + (bg - ag) * t);
    const bv = Math.round(ab + (bb - ab) * t);
    return `rgb(${r},${g},${bv})`;
}
