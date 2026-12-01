import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, BellOff, BellRing, Check, CheckCheck, Info, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { requestNotificationPermission, getNotificationPermissionState } from '../../services/onesignal';
import {
  AppNotificationRow,
  NOTIFICATIONS_UPDATED_EVENT,
  supabaseNotificationsService,
} from '../../services/notifications/supabaseNotificationsService';

export const NotificationBell: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [isLoadingPush, setIsLoadingPush] = useState(false);
  const [showIOSHelp, setShowIOSHelp] = useState(false);
  const [isInboxOpen, setIsInboxOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotificationRow[]>([]);

  const isIOS =
    typeof navigator !== 'undefined' &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      ('standalone' in window.navigator && (window.navigator as any).standalone === true));

  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated || !user?.id) return;
    const rows = await supabaseNotificationsService.listMyNotifications(user.id);
    setNotifications(rows);
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    void getNotificationPermissionState().then((state) => {
      setPermission(state);
    });
  }, []);

  useEffect(() => {
    void loadNotifications();
    const handleRefresh = () => {
      void loadNotifications();
    };
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleRefresh);
    return () => {
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleRefresh);
    };
  }, [loadNotifications]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsInboxOpen(false);
      }
    };
    if (isInboxOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isInboxOpen]);

  const handleTogglePush = async () => {
    if (isIOS && !isStandalone) {
      setShowIOSHelp(true);
      return;
    }

    setIsLoadingPush(true);
    try {
      const granted = await requestNotificationPermission();
      setPermission(granted ? 'granted' : 'denied');
    } catch {
      // Ignore errors
    } finally {
      setIsLoadingPush(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.leida).length;

  const handleNotificationClick = async (item: AppNotificationRow) => {
    if (!item.leida) {
      await supabaseNotificationsService.markAsRead(item.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, leida: true } : n)),
      );
    }
    setIsInboxOpen(false);
    if (item.link) {
      navigate(item.link);
    }
  };

  const handleMarkAllAsRead = async () => {
    await supabaseNotificationsService.markAllAsRead(user.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, leida: true })));
  };

  return (
    <>
      <div ref={containerRef} className="relative inline-flex items-center gap-2">
        {permission !== 'unsupported' && permission !== 'granted' && (
          <button
            type="button"
            onClick={handleTogglePush}
            disabled={isLoadingPush}
            title={
              permission === 'denied'
                ? 'Notificaciones push bloqueadas en tu navegador'
                : 'Activar notificaciones push'
            }
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              permission === 'denied'
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                : 'btn-3d-emerald text-white border-transparent shadow-sm hover:scale-[1.02]'
            }`}
          >
            {isLoadingPush ? (
              <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : permission === 'denied' ? (
              <>
                <BellOff size={14} />
                <span className="hidden sm:inline">Push bloqueado</span>
              </>
            ) : (
              <>
                <BellRing size={14} className="animate-bounce" />
                <span className="hidden sm:inline">Activar Push</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setIsInboxOpen((prev) => !prev);
            void loadNotifications();
          }}
          title="Bandeja de notificaciones"
          className="relative flex items-center justify-center w-9 h-9 rounded-full bg-white/90 dark:bg-zinc-900/90 border border-slate-200 dark:border-white/15 text-slate-700 dark:text-gray-200 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400 shadow-sm transition-all"
        >
          <Bell size={17} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-black flex items-center justify-center shadow">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {isInboxOpen && (
          <div className="absolute right-0 top-11 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 shadow-2xl z-[80] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Notificaciones</h3>
                <p className="text-[11px] text-slate-500 dark:text-gray-400">
                  {unreadCount > 0 ? `${unreadCount} sin leer` : 'Todo al día'}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
                  >
                    <CheckCheck size={13} />
                    <span>Leer todas</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setIsInboxOpen(false);
                    navigate('/configuracion/notificaciones');
                  }}
                  title="Configurar notificaciones"
                  className="p-1.5 rounded-lg text-slate-500 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white"
                >
                  <Settings size={15} />
                </button>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-slate-500 dark:text-gray-400">
                  No tenés notificaciones recientes.
                </div>
              ) : (
                notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void handleNotificationClick(item)}
                    className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors flex items-start gap-3 ${
                      !item.leida ? 'bg-emerald-500/5' : ''
                    }`}
                  >
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                        !item.leida ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-zinc-700'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {item.titulo}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-gray-300 mt-0.5 line-clamp-2">
                        {item.mensaje}
                      </p>
                      <p className="text-[10px] text-slate-400 dark:text-gray-500 mt-1">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-black/30 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-gray-400">
                {permission === 'granted' ? (
                  <>
                    <Check size={12} className="text-emerald-500" />
                    Push activo
                  </>
                ) : (
                  'Solo bandeja interna'
                )}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsInboxOpen(false);
                  navigate('/configuracion/notificaciones');
                }}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Configurar alertas
              </button>
            </div>
          </div>
        )}
      </div>

      {showIOSHelp && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowIOSHelp(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#141414] p-6 shadow-2xl border border-slate-200 dark:border-white/10 text-slate-800 dark:text-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
              <Info size={24} />
            </div>

            <h3 className="text-lg font-bold mb-2">Requisito para iPhone / iPad</h3>
            <p className="text-xs text-slate-600 dark:text-gray-300 leading-relaxed mb-4">
              Apple exige que la aplicación esté agregada a tu pantalla de inicio para poder enviarte notificaciones push:
            </p>

            <ol className="text-xs text-slate-600 dark:text-gray-300 space-y-2 mb-6 list-decimal list-inside bg-slate-50 dark:bg-white/5 p-3 rounded-2xl">
              <li>Tocá el botón <strong>Compartir</strong> (ícono cuadrado con flecha arriba) en Safari.</li>
              <li>Elegí <strong>«Agregar a pantalla de inicio»</strong>.</li>
              <li>Abrí la app desde tu pantalla de inicio y tocá <strong>Activar Push</strong>.</li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSHelp(false)}
              className="w-full py-2.5 rounded-xl btn-3d-emerald text-white font-bold text-xs uppercase tracking-wider"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
