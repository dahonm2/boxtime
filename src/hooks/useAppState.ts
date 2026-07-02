import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';

/**
 * Hook that detects app background/foreground transitions.
 * Returns nothing — calls onForeground with elapsed ms when app returns to active.
 */
export function useAppState(
    onBackground?: () => void,
    onForeground?: (elapsedMs: number) => void
): void {
    const appState = useRef<AppStateStatus>(AppState.currentState);
    const backgroundTime = useRef<number | null>(null);

    useEffect(() => {
        const sub = AppState.addEventListener('change', (nextState) => {
            if (appState.current === 'active' && nextState.match(/inactive|background/)) {
                // Going to background
                backgroundTime.current = Date.now();
                onBackground?.();
            }

            if (appState.current.match(/inactive|background/) && nextState === 'active') {
                // Returning to foreground
                if (backgroundTime.current) {
                    const elapsed = Date.now() - backgroundTime.current;
                    onForeground?.(elapsed);
                    backgroundTime.current = null;
                }
            }

            appState.current = nextState;
        });

        return () => sub.remove();
    }, [onBackground, onForeground]);
}
