import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, RefreshControl } from 'react-native';
import { useApp } from '../contexts/AppContext';
import { useTheme } from '../constants/theme';

const MAX_PULL_REFRESH_MS = 3000;

export function usePullToRefresh() {
  const { refreshAllData, syncCachedNotifications } = useApp();
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const isMountedRef = useRef(true);
  const refreshingRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);

  const stopRefreshing = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    refreshingRef.current = false;
    if (isMountedRef.current) {
      setRefreshing(false);
      setRefreshKey((k) => k + 1);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    if (refreshingRef.current) return;
    refreshingRef.current = true;
    setRefreshing(true);

    let timedOut = false;
    const timeoutPromise = new Promise<void>((resolve) => {
      timeoutRef.current = setTimeout(() => {
        timedOut = true;
        resolve();
      }, MAX_PULL_REFRESH_MS);
    });

    const runRefresh = async () => {
      await refreshAllData();
      if (!timedOut && Platform.OS === 'android') {
        await syncCachedNotifications({ forceRescan: true });
      }
    };

    try {
      await Promise.race([runRefresh(), timeoutPromise]);
    } finally {
      stopRefreshing();
    }
  }, [refreshAllData, syncCachedNotifications, stopRefreshing]);

  const refreshControl = useMemo(
    () =>
      React.createElement(RefreshControl, {
        refreshing,
        onRefresh,
        tintColor: colors.primary,
        colors: [colors.primary],
        progressBackgroundColor: colors.surface,
      }),
    [refreshing, onRefresh, colors.primary, colors.surface]
  );

  return { refreshing, refreshKey, onRefresh, refreshControl };
}
