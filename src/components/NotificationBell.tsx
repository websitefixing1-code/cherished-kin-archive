import { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Link } from "@/lib/router-compat";
import { useUnreadNotifications } from '@/hooks/useUnreadNotifications';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { markAllNotificationsAsRead } from '@/lib/notificationApi';

interface NotificationItem {
  id: string;
  notification_id: string;
  is_read: boolean;
  created_at: string;
  notification: {
    title: string;
    message: string;
    image_url: string | null;
    notification_type: string;
  };
}

interface NotificationBellProps {
  className?: string;
  buttonClassName?: string;
  iconClassName?: string;
}

export const NotificationBell = ({
  className = "",
  buttonClassName = "",
  iconClassName = "",
}: NotificationBellProps) => {
  const { user } = useAuth();
  const { unreadCount, refetch } = useUnreadNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const fetchRecent = async () => {
    if (!user?.id) return;
    setLoading(true);
    const { data } = await supabase
      .from('user_notifications')
      .select('id, notification_id, is_read, created_at, notification:notifications(title, message, image_url, notification_type)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(6);
    setNotifications((data as unknown as NotificationItem[]) || []);
    setLoading(false);
  };

  const handleToggle = () => {
    if (!isOpen) fetchRecent();
    setIsOpen(!isOpen);
  };

  const markAsRead = async (id: string) => {
    await supabase
      .from('user_notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', id);
    refetch();
  };

  const handleNotificationClick = (item: NotificationItem) => {
    if (!item.is_read) markAsRead(item.id);
    setIsOpen(false);
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await markAllNotificationsAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      refetch();
    } catch (e) {
      console.error('Failed to mark all read:', e);
    } finally {
      setMarkingAll(false);
    }
  };

  const getTypeIcon = (type: string) => {
    if (type === 'admin') return '🔔';
    return '📢';
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        onClick={handleToggle}
        className={buttonClassName || "relative flex items-center justify-center h-8 w-8 sm:h-9 sm:w-9 hover:bg-white/10 rounded-lg text-blue-500 transition-colors cursor-pointer"}
        aria-label="Notifications"
      >
        <Bell className={iconClassName || "h-4 w-4 sm:h-4.5 sm:w-4.5 text-blue-500 hover:text-blue-400"} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[15px] h-[15px] sm:min-w-[17px] sm:h-[17px] px-0.5 sm:px-1 text-[9px] sm:text-[10px] font-bold text-white bg-blue-600 rounded-full leading-none shadow-[0_0_8px_rgba(59,130,246,0.8)] animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-10 sm:top-12 w-72 sm:w-80 bg-[#080f1f] border border-cyan-500/30 rounded-xl shadow-[0_15px_40px_rgba(0,0,0,0.85),0_0_25px_rgba(38,247,253,0.18)] z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between px-4 py-3 border-b border-cyan-500/20">
            <h3 className="text-sm font-semibold text-white">Notifications</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  disabled={markingAll}
                  className="flex items-center gap-1 text-[10px] font-medium text-cyan-400 hover:text-cyan-300 transition-colors disabled:opacity-50"
                >
                  <CheckCheck className="h-3 w-3" />
                  Mark all read
                </button>
              )}
              {unreadCount > 0 && (
                <span className="text-[10px] text-cyan-300 bg-cyan-500/15 border border-cyan-400/30 px-1.5 py-0.5 rounded-full font-semibold">
                  {unreadCount}
                </span>
              )}
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="px-4 py-6 text-center text-sm text-muted-foreground">Loading...</div>
            ) : notifications.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-muted-foreground">No notifications yet</div>
            ) : (
              notifications.map((item) => (
                <Link
                  key={item.id}
                  to="/notifications"
                  onClick={() => handleNotificationClick(item)}
                  className={`block px-4 py-3 hover:bg-accent/50 transition-colors border-b border-border/50 last:border-0 ${
                    !item.is_read ? 'bg-primary/5' : ''
                  }`}
                >
                  <div className="flex gap-3">
                    {!item.is_read && (
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(38,247,253,0.8)] flex-shrink-0" />
                    )}
                    <div className={!item.is_read ? '' : 'pl-5'}>
                      <p className="text-sm font-medium text-white line-clamp-1">
                        <span className="mr-1">{getTypeIcon(item.notification?.notification_type)}</span>
                        {item.notification?.title || 'Notification'}
                      </p>
                      <p className="text-xs text-slate-300 line-clamp-2 mt-0.5">
                        {item.notification?.message || ''}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>

          <Link
            to="/notifications"
            onClick={() => setIsOpen(false)}
            className="block px-4 py-2.5 text-center text-xs font-semibold text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 transition-colors border-t border-cyan-500/20"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
};