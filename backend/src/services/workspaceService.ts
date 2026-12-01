import { workspaceRepository } from '../repositories/workspaceRepository.js';
import type { UserProfileRecord, UserSettingsRecord } from '../types/task.js';
import { isValidPriority } from '../utils/validation.js';

export class WorkspaceService {
  async getBootstrapSettings(workspaceId?: string) {
    return workspaceRepository.getProfileAndSettings(workspaceId);
  }

  async updateSettings(
    body: Record<string, unknown>,
    workspaceId?: string
  ): Promise<{ profile: UserProfileRecord; settings: UserSettingsRecord }> {
    const current = await workspaceRepository.getProfileAndSettings(workspaceId);
    let nextProfile = current.profile;
    let nextSettings = current.settings;

    if (body.profile && typeof body.profile === 'object') {
      const p = body.profile as Record<string, unknown>;
      const patch: Partial<UserProfileRecord> = {};
      if (typeof p.name === 'string' && p.name.trim()) patch.name = p.name.trim();
      if (typeof p.email === 'string' && p.email.trim()) patch.email = p.email.trim();
      if (typeof p.role === 'string' && p.role.trim()) patch.role = p.role.trim();
      if (typeof p.avatarUrl === 'string' && p.avatarUrl.trim()) patch.avatarUrl = p.avatarUrl.trim();
      nextProfile = await workspaceRepository.upsertProfile(patch, workspaceId);
    }

    if (body.settings && typeof body.settings === 'object') {
      const s = body.settings as Record<string, unknown>;
      const patch: Partial<UserSettingsRecord> = {};
      if (isValidPriority(s.defaultPriority)) patch.defaultPriority = s.defaultPriority;
      if (s.theme === 'light' || s.theme === 'dark') patch.theme = s.theme;
      if (s.density === 'comfortable' || s.density === 'compact') patch.density = s.density;
      if (s.defaultView === 'list' || s.defaultView === 'grid') patch.defaultView = s.defaultView;
      if (typeof s.showCompletedInDashboard === 'boolean') {
        patch.showCompletedInDashboard = s.showCompletedInDashboard;
      }
      if (typeof s.emailDigest === 'boolean') patch.emailDigest = s.emailDigest;
      if (typeof s.dueReminders === 'boolean') patch.dueReminders = s.dueReminders;
      nextSettings = await workspaceRepository.upsertSettings(patch, workspaceId);
    }

    return { profile: nextProfile, settings: nextSettings };
  }
}

export const workspaceService = new WorkspaceService();
