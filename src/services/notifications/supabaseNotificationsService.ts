import { getSupabaseClient } from '../supabaseClient';
import { NOTIFICATION_CATALOG, NotificationType } from './notificationCatalog';

export interface AppNotificationRow {
  id: string;
  userId: string | null;
  targetRole: string | null;
  targetCell: string | null;
  tipo: NotificationType | string;
  titulo: string;
  mensaje: string;
  link: string | null;
  leida: boolean;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface NotificationPreference {
  tipo: NotificationType;
  inApp: boolean;
  push: boolean;
}

const LOCAL_NOTIFS_KEY = 'cmv_local_notifications_v1';
const LOCAL_PREFS_KEY = 'cmv_local_notif_prefs_v1';

export const NOTIFICATIONS_UPDATED_EVENT = 'cmv_notifications_updated';

const emitUpdated = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
  }
};

const readLocalNotifs = (): AppNotificationRow[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_NOTIFS_KEY);
    return raw ? (JSON.parse(raw) as AppNotificationRow[]) : [];
  } catch {
    return [];
  }
};

const saveLocalNotifs = (rows: AppNotificationRow[]) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_NOTIFS_KEY, JSON.stringify(rows.slice(0, 60)));
  } catch {
    // Ignore storage errors
  }
};

const readLocalPrefs = (userId: string): Record<string, { inApp: boolean; push: boolean }> => {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(`${LOCAL_PREFS_KEY}_${userId}`);
    return raw ? (JSON.parse(raw) as Record<string, { inApp: boolean; push: boolean }>) : {};
  } catch {
    return {};
  }
};

const saveLocalPrefs = (userId: string, prefs: Record<string, { inApp: boolean; push: boolean }>) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${LOCAL_PREFS_KEY}_${userId}`, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
};

const isUuid = (value?: string | null): boolean =>
  Boolean(value && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value));

export const supabaseNotificationsService = {
  async listMyNotifications(userId: string): Promise<AppNotificationRow[]> {
    const client = getSupabaseClient();
    if (!client || !isUuid(userId)) {
      return readLocalNotifs();
    }

    const { data, error } = await client
      .from('notificaciones')
      .select('id,user_id,target_role,target_cell,tipo,titulo,mensaje,link,leida,metadata,created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(30);

    if (error || !data) {
      return readLocalNotifs();
    }

    return data.map((row) => ({
      id: row.id,
      userId: row.user_id,
      targetRole: row.target_role,
      targetCell: row.target_cell,
      tipo: row.tipo,
      titulo: row.titulo,
      mensaje: row.mensaje,
      link: row.link,
      leida: Boolean(row.leida),
      metadata: (row.metadata as Record<string, unknown>) ?? {},
      createdAt: row.created_at,
    }));
  },

  async markAsRead(notificationId: string): Promise<void> {
    const local = readLocalNotifs().map((n) =>
      n.id === notificationId ? { ...n, leida: true } : n,
    );
    saveLocalNotifs(local);

    const client = getSupabaseClient();
    if (client && isUuid(notificationId)) {
      await client.from('notificaciones').update({ leida: true }).eq('id', notificationId);
    }
    emitUpdated();
  },

  async markAllAsRead(userId: string): Promise<void> {
    const local = readLocalNotifs().map((n) => ({ ...n, leida: true }));
    saveLocalNotifs(local);

    const client = getSupabaseClient();
    if (client && isUuid(userId)) {
      await client
        .from('notificaciones')
        .update({ leida: true })
        .eq('user_id', userId)
        .eq('leida', false);
    }
    emitUpdated();
  },

  async getUserPreferences(userId: string): Promise<NotificationPreference[]> {
    const localMap = readLocalPrefs(userId);
    const client = getSupabaseClient();

    const dbMap: Record<string, { inApp: boolean; push: boolean }> = { ...localMap };

    if (client && isUuid(userId)) {
      const { data } = await client
        .from('notificacion_preferencias')
        .select('tipo,in_app,push')
        .eq('user_id', userId);

      if (data) {
        for (const row of data) {
          dbMap[row.tipo] = {
            inApp: Boolean(row.in_app),
            push: Boolean(row.push),
          };
        }
      }
    }

    return NOTIFICATION_CATALOG.map((item) => ({
      tipo: item.tipo,
      inApp: dbMap[item.tipo]?.inApp ?? item.defaultInApp,
      push: dbMap[item.tipo]?.push ?? item.defaultPush,
    }));
  },

  async saveUserPreference(
    userId: string,
    tipo: NotificationType,
    values: { inApp: boolean; push: boolean },
  ): Promise<{ ok: boolean; error?: string }> {
    const current = readLocalPrefs(userId);
    current[tipo] = values;
    saveLocalPrefs(userId, current);

    const client = getSupabaseClient();
    if (!client || !isUuid(userId)) {
      return { ok: true };
    }

    const { error } = await client.from('notificacion_preferencias').upsert(
      {
        user_id: userId,
        tipo,
        in_app: values.inApp,
        push: values.push,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,tipo' },
    );

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  },

  async dispatchNotification(params: {
    recipientUserId?: string;
    targetRole?: string;
    targetCell?: string;
    tipo: NotificationType;
    titulo: string;
    mensaje: string;
    link?: string;
    metadata?: Record<string, unknown>;
    createdBy?: string;
  }): Promise<{ ok: boolean; pushSent: boolean }> {
    let allowInApp = true;
    let allowPush = true;

    if (params.recipientUserId) {
      const prefs = await this.getUserPreferences(params.recipientUserId);
      const found = prefs.find((p) => p.tipo === params.tipo);
      if (found) {
        allowInApp = found.inApp;
        allowPush = found.push;
      }
    }

    if (allowInApp) {
      const localItem: AppNotificationRow = {
        id: `local-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        userId: params.recipientUserId ?? null,
        targetRole: params.targetRole ?? null,
        targetCell: params.targetCell ?? null,
        tipo: params.tipo,
        titulo: params.titulo,
        mensaje: params.mensaje,
        link: params.link ?? null,
        leida: false,
        metadata: params.metadata ?? {},
        createdAt: new Date().toISOString(),
      };
      saveLocalNotifs([localItem, ...readLocalNotifs()]);

      const client = getSupabaseClient();
      if (client && isUuid(params.recipientUserId)) {
        await client.from('notificaciones').insert({
          user_id: params.recipientUserId,
          target_role: params.targetRole ?? null,
          target_cell: params.targetCell ?? null,
          tipo: params.tipo,
          titulo: params.titulo,
          mensaje: params.mensaje,
          link: params.link ?? null,
          leida: false,
          metadata: params.metadata ?? {},
          created_by: isUuid(params.createdBy) ? params.createdBy : null,
        });
      }
      emitUpdated();
    }

    let pushSent = false;
    if (allowPush) {
      const client = getSupabaseClient();
      if (client) {
        try {
          const { data } = await client.functions.invoke('send-push-notification', {
            body: {
              recipientUserId: params.recipientUserId,
              targetRole: params.targetRole,
              targetCell: params.targetCell,
              tipo: params.tipo,
              titulo: params.titulo,
              mensaje: params.mensaje,
              link: params.link,
              metadata: params.metadata,
            },
          });
          pushSent = Boolean(data?.ok);
        } catch {
          // Edge function optional if OneSignal REST key is not configured yet
        }
      }
    }

    return { ok: true, pushSent };
  },
};
