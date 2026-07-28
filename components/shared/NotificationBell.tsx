'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Bell } from 'lucide-react';

interface Notification {
  id: string;
  message: string;
  time: string;
  read: boolean;
  href: string;
}

interface NotificationBellProps {
  role: 'user' | 'company' | 'admin';
  userId?: string;
  companyId?: string;
}

export function NotificationBell({ role, userId, companyId }: NotificationBellProps) {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const storageKey = useMemo(() => `smarttour.notification-read.${role}.${userId || companyId || 'guest'}`, [role, userId, companyId]);

  const saveReadIds = useCallback((ids: string[]) => {
    if (typeof window !== 'undefined') localStorage.setItem(storageKey, JSON.stringify(ids));
  }, [storageKey]);

  useEffect(() => {
    const readIds = new Set<string>(typeof window === 'undefined' ? [] : JSON.parse(localStorage.getItem(storageKey) || '[]'));
    const applyReadState = (items: Omit<Notification, 'read'>[]) => {
      setNotifications(previous => {
        const merged = new Map(previous.map(item => [item.id, item]));
        items.forEach(item => merged.set(item.id, { ...item, read: readIds.has(item.id) }));
        return Array.from(merged.values()).sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 20);
      });
    };

    async function load() {
      if (role === 'user' && userId) {
        const { data } = await supabase
          .from('bookings')
          .select('id, status, created_at, tours(title)')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(10);
        applyReadState(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (data ?? []).map((b: any) => ({
            id: b.id,
            message: `Your booking for "${b.tours?.title ?? 'a tour'}" is ${b.status}`,
            time: b.created_at,
            href: '/user/bookings',
          }))
        );
      } else if (role === 'company' && companyId) {
        const { data } = await supabase
          .from('bookings')
          .select('id, user_id, status, created_at, profiles:user_id(full_name), tours(title)')
          .eq('company_id', companyId)
          .order('created_at', { ascending: false })
          .limit(10);
        applyReadState(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (data ?? []).map((b: any) => ({
            id: b.id,
            message: `${b.profiles?.full_name ?? 'A traveler'} booked "${b.tours?.title ?? 'your tour'}"`,
            time: b.created_at,
            href: '/company/bookings',
          }))
        );
      } else if (role === 'admin') {
        const { data } = await supabase
          .from('companies')
          .select('id, name, status, created_at')
          .eq('status', 'pending')
          .order('created_at', { ascending: false })
          .limit(10);
        applyReadState(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (data ?? []).map((c: any) => ({
            id: c.id,
            message: `New company "${c.name}" is awaiting approval`,
            time: c.created_at,
            href: '/admin/companies',
          }))
        );
      }

      if ((role === 'user' && userId) || (role === 'company' && companyId)) {
        const unreadColumn = role === 'user' ? 'user_unread' : 'company_unread';
        const participantColumn = role === 'user' ? 'user_id' : 'company_id';
        const participantId = role === 'user' ? userId : companyId;
        const { data: chats } = await (supabase.from('conversations') as any)
          .select(`id, last_message, last_message_at, ${unreadColumn}`)
          .eq(participantColumn, participantId)
          .gt(unreadColumn, 0)
          .order('last_message_at', { ascending: false })
          .limit(10);
        applyReadState((chats ?? []).map((chat: any) => ({
          id: `chat-${chat.id}`,
          message: `New message: ${chat.last_message || 'Open your chat to read it.'}`,
          time: chat.last_message_at,
          href: `/${role}/chat/list`,
        })));
      }
    }
    load();
    const interval = window.setInterval(load, 30000);
    const channel = supabase.channel(`notifications-${role}-${userId || companyId || 'guest'}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: role === 'admin' ? 'companies' : 'bookings' }, load)
      .subscribe();
    const chatChannel = supabase.channel(`chat-notifications-${role}-${userId || companyId || 'guest'}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, load)
      .subscribe();

    return () => {
      window.clearInterval(interval);
      supabase.removeChannel(channel);
      supabase.removeChannel(chatChannel);
    };
  }, [role, userId, companyId, storageKey]);

  const unread = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    const ids = notifications.map(notification => notification.id);
    saveReadIds(ids);
    setNotifications(prev => prev.map(notification => ({ ...notification, read: true })));
  };

  const openNotification = (notification: Notification) => {
    const ids = Array.from(new Set([...notifications.filter(item => item.read).map(item => item.id), notification.id]));
    saveReadIds(ids);
    setNotifications(prev => prev.map(item => item.id === notification.id ? { ...item, read: true } : item));
    setOpen(false);
    router.push(notification.href);
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        className="notification-bell-trigger btn btn-secondary btn-icon"
        style={{ position: 'relative', background: '#FFFFFF', border: '1px solid rgba(15,23,42,0.14)', color: '#0A0A0A' }}
        title="Notifications"
      >
        <Bell size={16} />
        {unread > 0 && (
          <span style={{
            position: 'absolute', top: -4, right: -4,
            width: 16, height: 16,
            background: '#EF4444', borderRadius: '50%',
            fontSize: 9, color: 'white', fontWeight: 800,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setOpen(false)} />

          {/* Dropdown Panel */}
          <div style={{
            position: 'absolute', right: 0, top: 44,
            width: 320, background: '#FFFFFF',
            border: '1px solid rgba(15,23,42,0.12)',
            borderRadius: 16, boxShadow: '0 24px 64px rgba(15,23,42,0.14)',
            zIndex: 50, overflow: 'hidden',
          }}>
            <div style={{
              padding: '12px 16px', borderBottom: '1px solid rgba(15,23,42,0.1)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <p style={{ fontWeight: 700, fontSize: 14, color: '#0A0A0A', margin: 0 }}>Notifications</p>
              {unread > 0 && (
                <button
                  onClick={markAllRead}
                  style={{ fontSize: 12, color: '#9CA3AF', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  Mark all read
                </button>
              )}
            </div>

            <div style={{ maxHeight: 280, overflowY: 'auto' }}>
              {notifications.length === 0 ? (
                <div style={{ padding: '32px 16px', textAlign: 'center', color: '#6B7280', fontSize: 14 }}>
                  No notifications yet
                </div>
              ) : (
                notifications.map(n => (
                  <button key={n.id} onClick={() => openNotification(n)} style={{
                    width: '100%', textAlign: 'left', border: 'none',
                    padding: '12px 16px', borderBottom: '1px solid rgba(15,23,42,0.08)',
                    background: !n.read ? '#ECFDF5' : 'transparent',
                    cursor: 'pointer',
                  }}>
                    <p style={{ color: '#111827', fontSize: 13, margin: '0 0 4px' }}>{n.message}</p>
                    <p style={{ color: '#6B7280', fontSize: 11, margin: 0 }}>
                      {new Date(n.time).toLocaleDateString('en-PK', {
                        day: 'numeric', month: 'short',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
