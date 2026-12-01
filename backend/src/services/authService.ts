import { getSupabaseAuthClient } from '../config/supabase.js';
import { workspaceRepository } from '../repositories/workspaceRepository.js';
import type { UserProfileRecord, UserSettingsRecord } from '../types/task.js';
import { DEFAULT_USER_PROFILE, DEFAULT_WORKSPACE_ID } from '../utils/defaults.js';
import { HttpError } from '../utils/validation.js';

export interface AuthResult {
  authenticated: boolean;
  accessToken?: string;
  profile: UserProfileRecord;
  settings: UserSettingsRecord;
}

function deriveNameFromEmail(email: string): string {
  return (
    email
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase()) || DEFAULT_USER_PROFILE.name
  );
}

export class AuthService {
  async resolveWorkspaceId(authHeader?: string): Promise<string> {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return DEFAULT_WORKSPACE_ID;
    }
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return DEFAULT_WORKSPACE_ID;
    }
    try {
      const { data, error } = await getSupabaseAuthClient().auth.getUser(token);
      if (error || !data.user) {
        return DEFAULT_WORKSPACE_ID;
      }
      return data.user.id;
    } catch {
      return DEFAULT_WORKSPACE_ID;
    }
  }

  async login(emailRaw: unknown, passwordRaw: unknown): Promise<AuthResult> {
    const email = typeof emailRaw === 'string' ? emailRaw.trim() : '';
    const password = typeof passwordRaw === 'string' ? passwordRaw : '';

    if (!email || !email.includes('@')) {
      throw new HttpError(400, 'Please enter a valid email address.');
    }
    if (!password || password.length < 4) {
      throw new HttpError(400, 'Password must be at least 4 characters.');
    }

    const authClient = getSupabaseAuthClient();
    const { data, error } = await authClient.auth.signInWithPassword({ email, password });

    if (error) {
      throw new HttpError(401, error.message || 'Invalid email or password.');
    }

    const userId = data.user?.id ?? DEFAULT_WORKSPACE_ID;
    const workspace = await workspaceRepository.getProfileAndSettings(userId);
    const fullName =
      (data.user?.user_metadata?.full_name as string | undefined) ||
      workspace.profile.name ||
      deriveNameFromEmail(email);

    const profile: UserProfileRecord = {
      ...workspace.profile,
      email,
      name: fullName,
    };

    if (workspace.tablesReady) {
      await workspaceRepository.upsertProfile(profile, userId).catch(() => undefined);
    }

    return {
      authenticated: true,
      accessToken: data.session?.access_token,
      profile,
      settings: workspace.settings,
    };
  }

  async register(nameRaw: unknown, emailRaw: unknown, passwordRaw: unknown): Promise<AuthResult> {
    const name = typeof nameRaw === 'string' ? nameRaw.trim() : '';
    const email = typeof emailRaw === 'string' ? emailRaw.trim() : '';
    const password = typeof passwordRaw === 'string' ? passwordRaw : '';

    if (!name || name.length < 2) {
      throw new HttpError(400, 'Full name must be at least 2 characters.');
    }
    if (!email || !email.includes('@')) {
      throw new HttpError(400, 'Please enter a valid email address.');
    }
    if (!password || password.length < 6) {
      throw new HttpError(400, 'Password must be at least 6 characters.');
    }

    const authClient = getSupabaseAuthClient();
    const { data, error } = await authClient.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
      },
    });

    if (error) {
      throw new HttpError(400, error.message || 'Registration failed.');
    }

    const userId = data.user?.id ?? DEFAULT_WORKSPACE_ID;
    const workspace = await workspaceRepository.getProfileAndSettings(userId);
    const profile: UserProfileRecord = {
      ...workspace.profile,
      name,
      email,
    };

    if (workspace.tablesReady) {
      await workspaceRepository.upsertProfile(profile, userId).catch(() => undefined);
    }

    return {
      authenticated: true,
      accessToken: data.session?.access_token,
      profile,
      settings: workspace.settings,
    };
  }

  async logout(authHeader?: string): Promise<{ authenticated: boolean }> {
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice('Bearer '.length).trim();
      if (token) {
        await getSupabaseAuthClient(token).auth.signOut().catch(() => undefined);
      }
    }
    return { authenticated: false };
  }
}

export const authService = new AuthService();
