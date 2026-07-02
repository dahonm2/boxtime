/**
 * TheCanvasConfig.ts — Visual parameters and constants for THE CANVAS boxing timer
 */

export const CANVAS_SIZE = 360;
export const CANVAS_BG = '#ECE7DB'; // Warm Heritage Cream canvas texture
export const MARKING_BLUE = '#6B7F9C'; // Muted Slate Blue ring markings
export const MARKING_RED = '#852934';  // Oxblood Red ring markings
export const MARKING_GREY = '#C5BEB1'; // Muted cream/grey canvas lines

export const COLORS = {
    background: '#1A080A', // Deep Oxblood dark background
    canvas: CANVAS_BG,
    border: '#8C6F4F', // Antique Brass Border
    textDark: '#2E211F',
    textRed: '#852934', // Oxblood Red text
    textRest: '#4E5D73', // Muted Slate Blue
    scuff: 'rgba(140, 120, 100, 0.22)',
    sweat: 'rgba(107, 127, 156, 0.35)',
    chalk: 'rgba(245, 239, 235, 0.4)',
    cornerGlowRed: 'rgba(133, 41, 52, 0.25)',
    cornerGlowBlue: 'rgba(107, 127, 156, 0.25)',
};

// Pre-defined static coordinates for scuff marks, sweat stains, and footprints
// to ensure consistency and zero runtime overhead
export const BATTLE_SCUFFS = [
    { id: 'scuff-1', path: 'M 100 120 Q 110 135 95 150', progressLimit: 0.85 },
    { id: 'scuff-2', path: 'M 250 220 Q 235 240 260 255', progressLimit: 0.70 },
    { id: 'scuff-3', path: 'M 140 280 Q 155 260 170 290', progressLimit: 0.55 },
    { id: 'scuff-4', path: 'M 220 80 Q 200 95 210 110', progressLimit: 0.40 },
    { id: 'scuff-5', path: 'M 80 220 Q 90 200 70 190', progressLimit: 0.25 },
];

export const BATTLE_SWEAT = [
    { id: 'sweat-1', cx: 110, cy: 180, rx: 6, ry: 4, progressLimit: 0.80 },
    { id: 'sweat-2', cx: 230, cy: 130, rx: 4, ry: 3, progressLimit: 0.65 },
    { id: 'sweat-3', cx: 170, cy: 260, rx: 8, ry: 5, progressLimit: 0.50 },
    { id: 'sweat-4', cx: 290, cy: 210, rx: 5, ry: 4, progressLimit: 0.35 },
    { id: 'sweat-5', cx: 130, cy: 90, rx: 7, ry: 6, progressLimit: 0.20 },
];

export const BATTLE_CHALK = [
    { id: 'chalk-1', cx: 180, cy: 180, r: 85, progressLimit: 0.60 },
    { id: 'chalk-2', cx: 120, cy: 220, r: 55, progressLimit: 0.45 },
    { id: 'chalk-3', cx: 240, cy: 140, r: 65, progressLimit: 0.30 },
];
