import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { getSocket } from '../api/socket';
import { useAuth } from './AuthContext';
import { Notification } from '../types';
import i18n from '../i18n';

interface NotificationContextValue {
  items: Notification[];
  unread: number;
  push: (n: Notification) => void;
  dismiss: (index: number) => void;
  clear: () => void;
}

const NotificationContext = createContext<NotificationContextValue>(null!);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Notification[]>([]);
  const { user } = useAuth();

  const push = useCallback((n: Notification) => {
    setItems((prev) => [{ ...n, at: n.at || new Date().toISOString() }, ...prev].slice(0, 20));
  }, []);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !user) return;
    const onNotification = (n: Notification) => push(n);
    const onOrder = () => push({ message: i18n.t('notifications.events.order_updated'), at: new Date().toISOString() });
    
    const onInventory = (n: { message?: string }) => {
      // El administrador no tiene restaurante ni alertas de stock de inventario
      if (user.role === 'admin') return;
      push({ message: n.message ?? i18n.t('notifications.events.inventory_alert'), at: new Date().toISOString() });
    };
    
    const onRadarAlert = (a: { item?: string; level?: string; suggested_qty?: number; unit?: string; restaurant?: number }) => {
      if (user.role === 'admin') return;
      const item = a.item ?? i18n.t('notifications.events.supply');
      const level = i18n.t(a.level === 'critical' ? 'notifications.events.radar_critical' : 'notifications.events.radar_low');
      let message = i18n.t('notifications.events.radar_alert', { item, level });
      if (a.suggested_qty) {
        message += i18n.t('notifications.events.radar_suggestion', { qty: a.suggested_qty, unit: a.unit ?? '' });
      }
      push({ message, at: new Date().toISOString() });
    };
    
    const onRadarOffer = (o: { item?: string }) => {
      if (user.role === 'admin') return;
      push({
        message: i18n.t('notifications.events.radar_offer', { item: o.item ?? i18n.t('notifications.events.supply') }),
        at: new Date().toISOString(),
      });
    };

    const onAuditEntry = (data: any) => {
      if (user.role === 'admin') {
        const who = data?.user_name || data?.username || i18n.t('notifications.events.user');
        const action = data?.action || i18n.t('notifications.events.activity');
        const entity = data?.entity_type || i18n.t('notifications.events.system');
        push({
          message: i18n.t('notifications.events.audit_entry', { who, action, entity }),
          at: data?.created_at || new Date().toISOString(),
        });
      }
    };

    socket.on('notification:created', onNotification);
    socket.on('order:updated', onOrder);
    socket.on('inventory:alert', onInventory);
    socket.on('radar:alert', onRadarAlert);
    socket.on('radar:offer', onRadarOffer);
    socket.on('audit:new_entry', onAuditEntry);

    return () => {
      socket.off('notification:created', onNotification);
      socket.off('order:updated', onOrder);
      socket.off('inventory:alert', onInventory);
      socket.off('radar:alert', onRadarAlert);
      socket.off('radar:offer', onRadarOffer);
      socket.off('audit:new_entry', onAuditEntry);
    };
  }, [user, push]);

  const dismiss = (index: number) => setItems((prev) => prev.filter((_, i) => i !== index));
  const clear = () => setItems([]);

  return (
    <NotificationContext.Provider value={{ items, unread: items.length, push, dismiss, clear }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}