import { useCallback } from 'react';

type HapticStyle = 'light' | 'medium' | 'heavy' | 'selection' | 'success' | 'warning' | 'error';

export const useHapticFeedback = () => {
  const vibrate = useCallback((style: HapticStyle = 'light') => {
    // Check if vibration API is available
    if (!navigator.vibrate) return;

    // Different vibration patterns for different feedback styles
    const patterns: Record<HapticStyle, number | number[]> = {
      light: 10,
      medium: 20,
      heavy: 30,
      selection: 5,
      success: [10, 50, 10],
      warning: [20, 30, 20],
      error: [30, 50, 30, 50, 30],
    };

    navigator.vibrate(patterns[style]);
  }, []);

  const impactLight = useCallback(() => vibrate('light'), [vibrate]);
  const impactMedium = useCallback(() => vibrate('medium'), [vibrate]);
  const impactHeavy = useCallback(() => vibrate('heavy'), [vibrate]);
  const selectionChanged = useCallback(() => vibrate('selection'), [vibrate]);
  const notificationSuccess = useCallback(() => vibrate('success'), [vibrate]);
  const notificationWarning = useCallback(() => vibrate('warning'), [vibrate]);
  const notificationError = useCallback(() => vibrate('error'), [vibrate]);

  return {
    vibrate,
    impactLight,
    impactMedium,
    impactHeavy,
    selectionChanged,
    notificationSuccess,
    notificationWarning,
    notificationError,
  };
};
