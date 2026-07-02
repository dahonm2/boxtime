/**
 * TheArenaConfig.ts — Visual parameters and constants for THE ARENA timer
 */

export const ARENA_SIZE = 360;
export const TILE_SIZE = 60;
export const TILE_HEIGHT = 16; // 3D extrusion depth

export const COLORS = {
    background: '#040406',
    
    // Arena states
    tileTopActive: '#12131C',
    tileSideActive: '#0E0F16',
    tileBorderActive: '#00E5FF',
    tileGlowActive: 'rgba(0, 229, 255, 0.25)',

    // Rest states
    tileTopRest: '#0B0D19',
    tileSideRest: '#080912',
    tileBorderRest: '#5E5CE6',
    tileGlowRest: 'rgba(94, 92, 230, 0.25)',

    // Critical/Sudden Death states
    tileTopCritical: '#1C0C0E',
    tileSideCritical: '#14080A',
    tileBorderCritical: '#FF1744',
    tileGlowCritical: 'rgba(255, 23, 68, 0.45)',

    // Hologram & Projections
    holoCyan: 'rgba(0, 229, 255, 0.75)',
    holoCyanDim: 'rgba(0, 229, 255, 0.15)',
    holoRed: 'rgba(255, 23, 68, 0.85)',
    holoRedDim: 'rgba(255, 23, 68, 0.2)',
    holoRest: 'rgba(94, 92, 230, 0.75)',
    holoRestDim: 'rgba(94, 92, 230, 0.15)',

    // Laser ropes
    laserActive: '#00E5FF',
    laserRest: '#5E5CE6',
    laserCritical: '#FF1744',

    // Sparks
    sparkBright: '#FFFFFF',
    sparkCyan: '#00F0FF',
    sparkRed: '#FF3B30',
};

// Rendering order of tiles for Painter's algorithm (Back to Front)
export const TILE_RENDER_ORDER = [
    0, // Row 0, Col 0 (NW - Back-Left)
    1, // Row 0, Col 1 (N - Back-Center)
    3, // Row 1, Col 0 (W - Mid-Left)
    2, // Row 0, Col 2 (NE - Back-Right)
    4, // Row 1, Col 1 (C - Center)
    6, // Row 2, Col 0 (SW - Front-Left)
    5, // Row 1, Col 2 (E - Mid-Right)
    7, // Row 2, Col 1 (S - Front-Center)
    8, // Row 2, Col 2 (SE - Front-Right)
];

// Map tile index to grid Row/Col
export const TILE_GRID_MAP = [
    { row: 0, col: 0 }, // 0
    { row: 0, col: 1 }, // 1
    { row: 0, col: 2 }, // 2
    { row: 1, col: 0 }, // 3
    { row: 1, col: 1 }, // 4 (Center)
    { row: 1, col: 2 }, // 5
    { row: 2, col: 0 }, // 6
    { row: 2, col: 1 }, // 7
    { row: 2, col: 8 }, // 8 (Wait, row: 2, col: 2)
];

// Correcting indices mapping to Row/Col
export const getTileGridPos = (index: number) => {
    const row = Math.floor(index / 3);
    const col = index % 3;
    return { row, col };
};

// Order in which tiles collapse as time goes down (excluding Center tile 4)
export const COLLAPSE_ORDER = [
    0, // NW Corner
    2, // NE Corner
    6, // SW Corner
    8, // SE Corner
    1, // N Edge
    3, // W Edge
    5, // E Edge
    7, // S Edge
];
