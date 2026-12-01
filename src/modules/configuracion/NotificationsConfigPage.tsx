import { useEffect, useMemo, useState } from 'react';
import { Bell, BellRing, Check, Send, Smartphone, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { hasPermissionAtLeastForUser } from '../../lib/permissionsMatrix';
import {
  NOTIFICATION_CATALOG,
  NotificationCategory,
  NotificationType,
} from '../../services/notifications/notificationCatalog';
import {
  NotificationPreference,
  supabaseNotificationsService,
} from '../../services/notifications/supabaseNotificationsService';
import { AppUserRow, supabaseUsersService } from '../../services/supabaseUsersService';
import {
  getNotificationPermissionState,
  requestNotificationPermission,
} from '../../services/onesignal';
import { Toast } from '../../components/ui/Toast';

const CATEGORIES: NotificationCategory[] = [
  'Primeros Pasos',
  'Línea de Vida',
  'Escuelas',
  'Eventos',
  'Administración',
];

export const NotificationsConfigPage = () => {
  const { user } = useAuth();
  const canManageOthers = hasPermissionAtLeastForUser(user, 'configuracion', 'edit');

  const [users, setUsers] = useState<AppUserRow[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>(user.id);
  const [preferences, setPreferences] = useState<NotificationPreference[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [savingTipo, setSavingTipo] = useState<string | null>(null);
  const [pushStatus, setPushStatus] = useState<NotificationPermission | 'unsupported'>('default');
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    setSelectedUserId(user.id);
  }, [user.id]);

  useEffect(() => {
    void getNotificationPermissionState().then(setPushStatus);
  }, []);

  useEffect(() => {
    if (!canManageOthers) return;
    void supabaseUsersService.listUsers().then((list) => {
      setUsers(list.filter((u) => u.activo));
    });
  }, [canManageOthers]);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    void supabaseNotificationsService.getUserPreferences(selectedUserId).then((rows) => {
      if (!active) return;
      setPreferences(rows);
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedUserId]);

  const prefByTipo = useMemo(() => {
    const map = new Map<NotificationType, NotificationPreference>();
    for (const p of preferences) {
      map.set(p.tipo, p);
    }
    return map;
  }, [preferences]);

  const handleToggle = async (
    tipo: NotificationType,
    channel: 'inApp' | 'push',
    nextValue: boolean,
  ) => {
    const current = prefByTipo.get(tipo) ?? { tipo, inApp: true, push: true };
    const updated = {
      inApp: channel === 'inApp' ? nextValue : current.inApp,
      push: channel === 'push' ? nextValue : current.push,
    };

    setPreferences((prev) =>
      prev.map((item) => (item.tipo === tipo ? { ...item, ...updated } : item)),
    );
    setSavingTipo(tipo);
    const result = await supabaseNotificationsService.saveUserPreference(
      selectedUserId,
      tipo,
      updated,
    );
    setSavingTipo(null);

    if (!result.ok) {
      setToast({ text: result.error ?? 'No se pudo guardar preferencia.', type: 'error' });
      return;
    }
    setToast({ text: 'Preferencia actualizada.', type: 'success' });
  };

  const handleEnableBrowserPush = async () => {
    const granted = await requestNotificationPermission();
    setPushStatus(granted ? 'granted' : 'denied');
    setToast({
      text: granted
        ? 'Notificaciones push activadas en este dispositivo.'
        : 'El navegador bloqueó el permiso push (revisá configuración del sitio o HTTPS).',
      type: granted ? 'success' : 'error',
    });
  };

  const handleSendTest = async () => {
    setIsSendingTest(true);
    const targetUser = users.find((u) => u.id === selectedUserId);
    const res = await supabaseNotificationsService.dispatchNotification({
      recipientUserId: selectedUserId,
      targetCell: user.primaryCell,
      tipo: 'primeros_pasos_derivacion',
      titulo: 'Prueba de Notificación CMV',
      mensaje: `Hola ${targetUser?.nombre ?? user.name}, tu bandeja y alertas de CMV Plataforma están funcionando correctamente.`,
      link: '/configuracion/notificaciones',
      createdBy: user.id,
    });
    setIsSendingTest(false);
    setToast({
      text: res.pushSent
        ? 'Notificación de prueba enviada a bandeja interna y push OneSignal.'
        : 'Notificación de prueba guardada en la bandeja interna (campanita).',
      type: 'success',
    });
  };

  const selectedUserLabel =
    users.find((u) => u.id === selectedUserId)?.nombre ?? user.name;

  return (
    <div className="space-y-6 pb-20">
      <header className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              Configuración de Notificaciones
            </h1>
            <p className="text-sm text-slate-600 dark:text-gray-400">
              Elegí qué alertas querés recibir en tu bandeja interna (campanita) y por notificación push.
            </p>
          </div>

          {canManageOthers && (
            <div className="flex flex-wrap gap-2">
              <Link
                to="/configuracion/usuarios"
                className="rounded-xl border border-slate-200 dark:border-white/10 px-3 py-2 text-xs uppercase tracking-widest font-black text-slate-600 dark:text-gray-300 hover:border-[#c5a059]/40"
              >
                Usuarios
              </Link>
              <Link
                to="/configuracion/celulas"
                className="rounded-xl border border-slate-200 dark:border-white/10 px-3 py-2 text-xs uppercase tracking-widest font-black text-slate-600 dark:text-gray-300 hover:border-[#c5a059]/40"
              >
                Células
              </Link>
              <Link
                to="/configuracion/matrimonios"
                className="rounded-xl border border-slate-200 dark:border-white/10 px-3 py-2 text-xs uppercase tracking-widest font-black text-slate-600 dark:text-gray-300 hover:border-[#c5a059]/40"
              >
                Matrimonios
              </Link>
              <Link
                to="/configuracion/discipulado"
                className="rounded-xl border border-slate-200 dark:border-white/10 px-3 py-2 text-xs uppercase tracking-widest font-black text-slate-600 dark:text-gray-300 hover:border-[#c5a059]/40"
              >
                Discipulado
              </Link>
              <span className="rounded-xl border border-[#c5a059]/40 bg-[#c5a059]/10 px-3 py-2 text-xs uppercase tracking-widest font-black text-[#c5a059]">
                Notificaciones
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Tarjeta de estado del dispositivo + selector de usuario para admins */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <article className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Smartphone size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Estado Push en este dispositivo
              </h2>
              <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                {pushStatus === 'granted'
                  ? 'Este navegador/celular tiene permisos habilitados para recibir alertas push.'
                  : pushStatus === 'denied'
                    ? 'Permiso bloqueado en este navegador. Las alertas igual llegarán a la campanita interna.'
                    : 'Activá las alertas push para enterarte incluso con la app cerrada (requiere HTTPS o localhost).'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pushStatus === 'granted' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                <Check size={14} />
                Push activo
              </span>
            ) : (
              <button
                type="button"
                onClick={handleEnableBrowserPush}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-3d-emerald text-white text-xs font-black uppercase tracking-wider"
              >
                <BellRing size={14} />
                Activar Push aquí
              </button>
            )}

            <button
              type="button"
              onClick={handleSendTest}
              disabled={isSendingTest}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-gray-200 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              <Send size={13} />
              <span>{isSendingTest ? 'Enviando...' : 'Enviar alerta de prueba'}</span>
            </button>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#c5a059]/15 text-[#c5a059] flex items-center justify-center shrink-0">
              <Sparkles size={20} />
            </div>
            <div className="flex-1">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {canManageOthers ? 'Configurando preferencias de:' : 'Tus preferencias personales'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                {canManageOthers
                  ? 'Como administrador podés ajustar tus propias alertas o las de cualquier líder/hermano activo.'
                  : `Personalizá las notificaciones que querés recibir en tu cuenta (${user.name}).`}
              </p>
            </div>
          </div>

          {canManageOthers ? (
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#0a0a0a] p-2.5 text-sm font-semibold"
            >
              <option value={user.id}>Mi cuenta ({user.name})</option>
              {users
                .filter((u) => u.id !== user.id)
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nombre} ({u.rol.replace(/_/g, ' ')}) — {u.email}
                  </option>
                ))}
            </select>
          ) : (
            <div className="rounded-xl bg-slate-50 dark:bg-white/5 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-gray-300">
              Usuario activo: {selectedUserLabel}
            </div>
          )}
        </article>
      </section>

      {/* Catálogo de preferencias agrupado por categoría */}
      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] p-8 text-center text-sm text-slate-500 dark:text-gray-400">
          Cargando preferencias...
        </div>
      ) : (
        <div className="space-y-5">
          {CATEGORIES.map((categoria) => {
            const items = NOTIFICATION_CATALOG.filter((item) => item.categoria === categoria);
            return (
              <section
                key={categoria}
                className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] overflow-hidden"
              >
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell size={16} className="text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-sm font-black uppercase tracking-wider text-slate-800 dark:text-white">
                      {categoria}
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400 dark:text-gray-500">
                    Bandeja / Push
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-white/5">
                  {items.map((item) => {
                    const pref = prefByTipo.get(item.tipo) ?? {
                      tipo: item.tipo,
                      inApp: item.defaultInApp,
                      push: item.defaultPush,
                    };
                    const isSaving = savingTipo === item.tipo;

                    return (
                      <div
                        key={item.tipo}
                        className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 max-w-2xl">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {item.titulo}
                            </p>
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-[10px] font-bold text-slate-500 dark:text-gray-400">
                              Sugerido: {item.rolesSugeridos}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-gray-400">
                            {item.descripcion}
                          </p>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-gray-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={pref.inApp}
                              disabled={isSaving}
                              onChange={(e) =>
                                void handleToggle(item.tipo, 'inApp', e.target.checked)
                              }
                              className="w-4 h-4 accent-emerald-600 rounded"
                            />
                            <span>Campanita</span>
                          </label>

                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-gray-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={pref.push}
                              disabled={isSaving}
                              onChange={(e) =>
                                void handleToggle(item.tipo, 'push', e.target.checked)
                              }
                              className="w-4 h-4 accent-emerald-600 rounded"
                            />
                            <span>Push Móvil/PC</span>
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {toast && (
        <Toast
          message={toast.text}
          isVisible={true}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};
