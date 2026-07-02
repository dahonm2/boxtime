/**
 * Format seconds into MM:SS display string
 */
export function formatTime(totalSeconds: number): string {
    const mins = Math.floor(Math.max(0, totalSeconds) / 60);
    const secs = Math.floor(Math.max(0, totalSeconds) % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format seconds into human readable duration (e.g., "1h 23m")
 */
export function formatDuration(totalSeconds: number): string {
    if (totalSeconds < 60) return `${Math.round(totalSeconds)}s`;
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
}

/**
 * Get day name abbreviation from a Date
 */
export function getDayAbbrev(date: Date): string {
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()];
}
