import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AppData, AppNotification } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { generateNotifications } from '../utils/notifications';
import { ToastContainer, ToastItem } from '../components/ui/Toast';

interface AppContextValue {
  data: AppData;
  updateData: (updater: AppData | ((prev: AppData) => AppData)) => void;
  resetAllData: () => AppData;
  notifications: AppNotification[];
  unreadCount: number;
  toggleNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  showToast: (message: string, type?: ToastItem['type']) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { data, updateData, resetAllData } = useLocalStorage();
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastItem['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3400);
    },
    [dismissToast]
  );

  const notifications = useMemo(() => generateNotifications(data), [data]);
  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const toggleNotificationRead = useCallback(
    (id: string) => {
      updateData((prev) => {
        const exists = prev.readNotificationIds.includes(id);
        return {
          ...prev,
          readNotificationIds: exists
            ? prev.readNotificationIds.filter((nid) => nid !== id)
            : [...prev.readNotificationIds, id],
        };
      });
    },
    [updateData]
  );

  const markAllNotificationsRead = useCallback(() => {
    const allIds = notifications.map((n) => n.id);
    updateData((prev) => ({
      ...prev,
      readNotificationIds: Array.from(new Set([...prev.readNotificationIds, ...allIds])),
    }));
  }, [notifications, updateData]);

  const value = useMemo<AppContextValue>(
    () => ({
      data,
      updateData,
      resetAllData,
      notifications,
      unreadCount,
      toggleNotificationRead,
      markAllNotificationsRead,
      showToast,
    }),
    [
      data,
      updateData,
      resetAllData,
      notifications,
      unreadCount,
      toggleNotificationRead,
      markAllNotificationsRead,
      showToast,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
