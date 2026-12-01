import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from '../config/supabase.js';
import type { UserProfileRecord, UserSettingsRecord } from '../types/task.js';
import {
  DEFAULT_USER_PROFILE,
  DEFAULT_USER_SETTINGS,
  DEFAULT_WORKSPACE_ID,
} from '../utils/defaults.js';
import { isMissingTableError, mapSupabaseError } from '../utils/supabaseErrors.js';

interface ProfileRow {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar_url: string | null;
}

interface SettingsRow {
  id: string;
  default_priority: string;
  theme: string;
  density: string;
  default_view: string;
  show_completed_in_dashboard: boolean;
  email_digest: boolean;
  due_reminders: boolean;
}

function mapProfile(row: ProfileRow): UserProfileRecord {
  return {
    name: row.name || DEFAULT_USER_PROFILE.name,
    email: row.email || DEFAULT_USER_PROFILE.email,
    role: row.role || DEFAULT_USER_PROFILE.role,
    avatarUrl: row.avatar_url || DEFAULT_USER_PROFILE.avatarUrl,
  };
}

function mapSettings(row: SettingsRow): UserSettingsRecord {
  return {
    defaultPriority:
      row.default_priority === 'low' ||
      row.default_priority === 'medium' ||
      row.default_priority === 'high'
        ? row.default_priority
        : DEFAULT_USER_SETTINGS.defaultPriority,
    theme: row.theme === 'dark' ? 'dark' : 'light',
    density: row.density === 'compact' ? 'compact' : 'comfortable',
    defaultView: row.default_view === 'grid' ? 'grid' : 'list',
    showCompletedInDashboard:
      typeof row.show_completed_in_dashboard === 'boolean'
        ? row.show_completed_in_dashboard
        : DEFAULT_USER_SETTINGS.showCompletedInDashboard,
    emailDigest:
      typeof row.email_digest === 'boolean'
        ? row.email_digest
        : DEFAULT_USER_SETTINGS.emailDigest,
    dueReminders:
      typeof row.due_reminders === 'boolean'
        ? row.due_reminders
        : DEFAULT_USER_SETTINGS.dueReminders,
  };
}

export class WorkspaceRepository {
  private get client(): SupabaseClient {
    return getSupabaseClient();
  }

  async getProfileAndSettings(
    workspaceId: string = DEFAULT_WORKSPACE_ID
  ): Promise<{
    profile: UserProfileRecord;
    settings: UserSettingsRecord;
    tablesReady: boolean;
  }> {
    const [profileRes, settingsRes] = await Promise.all([
      this.client.from('user_profiles').select('*').eq('id', workspaceId).maybeSingle(),
      this.client.from('user_settings').select('*').eq('id', workspaceId).maybeSingle(),
    ]);

    if (isMissingTableError(profileRes.error) || isMissingTableError(settingsRes.error)) {
      return {
        profile: { ...DEFAULT_USER_PROFILE },
        settings: { ...DEFAULT_USER_SETTINGS },
        tablesReady: false,
      };
    }

    if (profileRes.error) {
      throw mapSupabaseError(profileRes.error, 'load profile');
    }
    if (settingsRes.error) {
      throw mapSupabaseError(settingsRes.error, 'load settings');
    }

    return {
      profile: profileRes.data
        ? mapProfile(profileRes.data as ProfileRow)
        : { ...DEFAULT_USER_PROFILE },
      settings: settingsRes.data
        ? mapSettings(settingsRes.data as SettingsRow)
        : { ...DEFAULT_USER_SETTINGS },
      tablesReady: true,
    };
  }

  async upsertProfile(
    patch: Partial<UserProfileRecord>,
    workspaceId: string = DEFAULT_WORKSPACE_ID
  ): Promise<UserProfileRecord> {
    const current = await this.getProfileAndSettings(workspaceId);
    const merged: UserProfileRecord = {
      ...current.profile,
      ...patch,
    };

    const { data, error } = await this.client
      .from('user_profiles')
      .upsert(
        {
          id: workspaceId,
          name: merged.name,
          email: merged.email,
          role: merged.role,
          avatar_url: merged.avatarUrl,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select('*')
      .single();

    if (error) {
      throw mapSupabaseError(error, 'save profile');
    }
    return mapProfile(data as ProfileRow);
  }

  async upsertSettings(
    patch: Partial<UserSettingsRecord>,
    workspaceId: string = DEFAULT_WORKSPACE_ID
  ): Promise<UserSettingsRecord> {
    const current = await this.getProfileAndSettings(workspaceId);
    const merged: UserSettingsRecord = {
      ...current.settings,
      ...patch,
    };

    const { data, error } = await this.client
      .from('user_settings')
      .upsert(
        {
          id: workspaceId,
          default_priority: merged.defaultPriority,
          theme: merged.theme,
          density: merged.density,
          default_view: merged.defaultView,
          show_completed_in_dashboard: merged.showCompletedInDashboard,
          email_digest: merged.emailDigest,
          due_reminders: merged.dueReminders,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select('*')
      .single();

    if (error) {
      throw mapSupabaseError(error, 'save settings');
    }
    return mapSettings(data as SettingsRow);
  }
}

export const workspaceRepository = new WorkspaceRepository();
