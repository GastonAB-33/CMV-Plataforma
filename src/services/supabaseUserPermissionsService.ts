import { AppFeatureKey, normalizeFeatureKey, PermissionLevel } from '../lib/permissionsMatrix';
import { getSupabaseClient } from './supabaseClient';

interface UserPermissionRow {
  user_id: string;
  feature: string;
  permission: string;
}

const isPermission = (value: string): value is PermissionLevel =>
  ['view', 'edit', 'manage'].includes(value);

export const supabaseUserPermissionsService = {
  async listAll(): Promise<Array<{ userId: string; feature: AppFeatureKey; permission: PermissionLevel }>> {
    const client = getSupabaseClient();
    if (!client) {
      return [];
    }

    const { data, error } = await client
      .from('user_feature_permissions')
      .select('user_id,feature,permission');

    if (error || !data) {
      return [];
    }

    return (data as UserPermissionRow[])
      .map((row) => {
        const normalizedFeature = normalizeFeatureKey(row.feature);
        if (!normalizedFeature || !isPermission(row.permission)) {
          return null;
        }
        return {
          userId: row.user_id,
          feature: normalizedFeature,
          permission: row.permission as PermissionLevel,
        };
      })
      .filter(
        (row): row is { userId: string; feature: AppFeatureKey; permission: PermissionLevel } =>
          row !== null,
      );
  },

  async listForUser(userId: string): Promise<Array<{ feature: AppFeatureKey; permission: PermissionLevel }>> {
    const client = getSupabaseClient();
    if (!client) {
      return [];
    }

    const { data, error } = await client
      .from('user_feature_permissions')
      .select('feature,permission')
      .eq('user_id', userId);

    if (error || !data) {
      return [];
    }

    return (data as Array<{ feature: string; permission: string }>)
      .map((row) => {
        const normalizedFeature = normalizeFeatureKey(row.feature);
        if (!normalizedFeature || !isPermission(row.permission)) {
          return null;
        }
        return {
          feature: normalizedFeature,
          permission: row.permission as PermissionLevel,
        };
      })
      .filter((row): row is { feature: AppFeatureKey; permission: PermissionLevel } => row !== null);
  },

  async upsert(userId: string, feature: AppFeatureKey, permission: PermissionLevel) {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, error: 'Supabase no configurado.' };
    }

    const { error } = await client
      .from('user_feature_permissions')
      .upsert(
        {
          user_id: userId,
          feature,
          permission,
        },
        { onConflict: 'user_id,feature' },
      );

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  },

  async remove(userId: string, feature: AppFeatureKey) {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, error: 'Supabase no configurado.' };
    }

    const { error } = await client
      .from('user_feature_permissions')
      .delete()
      .eq('user_id', userId)
      .eq('feature', feature);

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  },
};
