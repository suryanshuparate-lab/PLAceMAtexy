import { useCallback, useEffect, useState } from 'react';
import { AppData } from '../types';
import { getData, resetData as resetStorageData, saveData } from '../utils/storage';

export function useLocalStorage() {
  const [data, setDataState] = useState<AppData>(() => getData());

  const updateData = useCallback((updater: AppData | ((prev: AppData) => AppData)) => {
    setDataState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveData(next);
      return next;
    });
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = resetStorageData();
    setDataState(fresh);
    return fresh;
  }, []);

  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === 'placemate_tracker_data_v1') {
        setDataState(getData());
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  return { data, updateData, resetAllData };
}
