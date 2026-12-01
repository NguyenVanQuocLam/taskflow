import type { UserProfileRecord, UserSettingsRecord } from '../types/task.js';

export const DEFAULT_USER_PROFILE: UserProfileRecord = {
  name: 'Alex Morgan',
  email: 'alex.morgan@taskflow.app',
  role: 'Product Lead',
  avatarUrl: '/src/assets/images/avatar_alex_morgan_1796110592447.jpg',
};

export const DEFAULT_USER_SETTINGS: UserSettingsRecord = {
  defaultPriority: 'medium',
  theme: 'light',
  density: 'comfortable',
  defaultView: 'list',
  showCompletedInDashboard: true,
  emailDigest: true,
  dueReminders: true,
};

export const DEFAULT_WORKSPACE_ID = '00000000-0000-0000-0000-000000000001';

export const DEFAULT_CATEGORIES = [
  { name: 'Product', color: '#6366F1' },
  { name: 'Engineering', color: '#0EA5E9' },
  { name: 'Design', color: '#EC4899' },
  { name: 'Marketing', color: '#F59E0B' },
  { name: 'Operations', color: '#10B981' },
  { name: 'Personal', color: '#8B5CF6' },
];
