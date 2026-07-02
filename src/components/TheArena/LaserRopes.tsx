/**
 * LaserRopes.tsx — Isometric ring ropes and corner posts
 *
 * Visual features:
 * - 4 Corner posts extruded in 3D
 * - Lasers connecting the posts (ropes)
 * - Laser ropes snap or shut down if their anchoring tiles collapse
 */

import React, { useMemo } from 'react';
import { G, Line, Polygon } from 'react-native-svg';
import { COLORS } from './TheArenaConfig';

interface LaserRopesProps {
    collapsedTiles: boolean[];
    isRest: boolean;
    isCritical: boolean;
}

export const LaserRopes: React.FC<LaserRopesProps> = React.memo(({
    collapsedTiles,
    isRest,
    isCritical,
}) => {
    // ─── Post active state (snaps if corner tile collapsed) ─────
    const isPostNWActive = !collapsedTiles[0]; // NW Corner
    const isPostNEActive = !collapsedTiles[2]; // NE Corner
    const isPostSWActive = !collapsedTiles[6]; // SW Corner
    const isPostSEActiveResolved = !collapsedTiles[8];

    // Colors
    const ropeColor = useMemo(() => {
        if (isCritical) return COLORS.laserCritical;
        if (isRest) return COLORS.laserRest;
        return COLORS.laserActive;
    }, [isCritical, isRest]);

    // ─── Post Coordinates ────────────────────────────────────
    // Corner posts sit at the outer corners of the 3x3 platform:
    // NW Post (Tile 0 edge)
    const nwX = 180 + (0 - 0) * 58 - 58;
    const nwY = 180 + (0 + 0) * 29 - 29;

    // NE Post (Tile 2 edge)
    const neX = 180 + (2 - 0) * 58;
    const neY = 180 + (2 + 0) * 29 - 29;

    // SW Post (Tile 6 edge)
    const swX = 180 + (0 - 2) * 58;
    const swY = 180 + (0 + 2) * 29 - 29;

    // SE Post (Tile 8 edge)
    const seX = 180 + (2 - 2) * 58 + 58;
    const seY = 180 + (2 + 2) * 29 - 29;

    const postHeight = 35;

    return (
        <G>
            {/* ─── Laser Ropes ───────────────────────────────────── */}
            {/* NW to NE Rope */}
            {isPostNWActive && isPostNEActive && (
                <G opacity={0.85}>
                    <Line x1={nwX} y1={nwY - 10} x2={neX} y2={neY - 10} stroke={ropeColor} strokeWidth={1.5} />
                    <Line x1={nwX} y1={nwY - 20} x2={neX} y2={neY - 20} stroke={ropeColor} strokeWidth={1.5} />
                    <Line x1={nwX} y1={nwY - 30} x2={neX} y2={neY - 30} stroke={ropeColor} strokeWidth={1.5} />
                </G>
            )}

            {/* NE to SE Rope */}
            {isPostNEActive && isPostSEActiveResolved && (
                <G opacity={0.85}>
                    <Line x1={neX} y1={neY - 10} x2={seX} y2={seY - 10} stroke={ropeColor} strokeWidth={1.5} />
                    <Line x1={neX} y1={neY - 20} x2={seX} y2={neY - 20} stroke={ropeColor} strokeWidth={1.5} />
                    <Line x1={neX} y1={neY - 30} x2={seX} y2={neY - 30} stroke={ropeColor} strokeWidth={1.5} />
                </G>
            )}

            {/* SE to SW Rope */}
            {isPostSEActiveResolved && isPostSWActive && (
                <G opacity={0.85}>
                    <Line x1={seX} y1={seY - 10} x2={swX} y2={swY - 10} stroke={ropeColor} strokeWidth={1.5} />
                    <Line x1={seX} y1={seY - 20} x2={swX} y2={swY - 20} stroke={ropeColor} strokeWidth={1.5} />
                    <Line x1={seX} y1={seY - 30} x2={swX} y2={swY - 30} stroke={ropeColor} strokeWidth={1.5} />
                </G>
            )}

            {/* SW to NW Rope */}
            {isPostSWActive && isPostNWActive && (
                <G opacity={0.85}>
                    <Line x1={swX} y1={swY - 10} x2={nwX} y2={nwY - 10} stroke={ropeColor} strokeWidth={1.5} />
                    <Line x1={swX} y1={swY - 20} x2={nwX} y2={nwY - 20} stroke={ropeColor} strokeWidth={1.5} />
                    <Line x1={swX} y1={swY - 30} x2={nwX} y2={nwY - 30} stroke={ropeColor} strokeWidth={1.5} />
                </G>
            )}

            {/* ─── Corner Posts (Extruded 3D Polygons) ────────────── */}
            {/* NW Post */}
            {isPostNWActive && (
                <G opacity={0.95}>
                    {/* Post structure */}
                    <Line x1={nwX} y1={nwY} x2={nwX} y2={nwY - postHeight} stroke={COLORS.tileSideActive} strokeWidth={4} />
                    <Line x1={nwX} y1={nwY} x2={nwX} y2={nwY - postHeight} stroke={ropeColor} strokeWidth={1} />
                </G>
            )}

            {/* NE Post */}
            {isPostNEActive && (
                <G opacity={0.95}>
                    <Line x1={neX} y1={neY} x2={neX} y2={neY - postHeight} stroke={COLORS.tileSideActive} strokeWidth={4} />
                    <Line x1={neX} y1={neY} x2={neX} y2={neY - postHeight} stroke={ropeColor} strokeWidth={1} />
                </G>
            )}

            {/* SW Post */}
            {isPostSWActive && (
                <G opacity={0.95}>
                    <Line x1={swX} y1={swY} x2={swX} y2={swY - postHeight} stroke={COLORS.tileSideActive} strokeWidth={4} />
                    <Line x1={swX} y1={swY} x2={swX} y2={swY - postHeight} stroke={ropeColor} strokeWidth={1} />
                </G>
            )}

            {/* SE Post */}
            {isPostSEActiveResolved && (
                <G opacity={0.95}>
                    <Line x1={seX} y1={seY} x2={seX} y2={seY - postHeight} stroke={COLORS.tileSideActive} strokeWidth={4} />
                    <Line x1={seX} y1={seY} x2={seX} y2={seY - postHeight} stroke={ropeColor} strokeWidth={1} />
                </G>
            )}
        </G>
    );
});
