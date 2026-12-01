import React, { useEffect, useState } from 'react';
import { Loader2, LogIn, LogOut, Monitor, Moon, Sun } from 'lucide-react';
import type { TaskPriority, TaskViewMode, UserProfile, UserSettings } from '../types/task';
import { Avatar } from '../components/Avatar';

interface SettingsViewProps {
  profile: UserProfile;
  settings: UserSettings;
  isSaving: boolean;
  onSaveProfile: (profile: Partial<UserProfile>) => Promise<void>;
  onUpdateSettings: (settings: Partial<UserSettings>) => Promise<void>;
  onOpenLogin: () => void;
  onSignOut: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  settings,
  isSaving,
  onSaveProfile,
  onUpdateSettings,
  onOpenLogin,
  onSignOut,
}) => {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [role, setRole] = useState(profile.role);
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
    setRole(profile.role);
  }, [profile]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setProfileError('Display name is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setProfileError('Please enter a valid email address.');
      return;
    }
    setProfileError('');
    await onSaveProfile({
      name: name.trim(),
      email: email.trim(),
      role: role.trim() || 'Member',
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Profile Information */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-semibold text-[#1E293B] dark:text-slate-100">
          Profile Information
        </h2>
        <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
          Manage your personal details displayed in the workspace.
        </p>

        <form onSubmit={handleProfileSubmit} className="mt-5 space-y-4">
          <div className="flex items-center gap-4">
            <Avatar src={profile.avatarUrl} name={name || profile.name} size="lg" />
            <div>
              <div className="text-sm font-medium text-[#1E293B] dark:text-slate-100">
                {profile.name}
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">{profile.email}</div>
            </div>
          </div>

          {profileError && (
            <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-red-400">
              {profileError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-name"
                className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
              >
                Full name
              </label>
              <input
                id="settings-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="settings-role"
                className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
              >
                Role
              </label>
              <input
                id="settings-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="settings-email"
              className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
            >
              Email address
            </label>
            <input
              id="settings-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4F46E5] disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{isSaving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Display & Theme Preferences */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-semibold text-[#1E293B] dark:text-slate-100">
          Display Preferences
        </h2>
        <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
          Customize theme, list density, and default workspace layout.
        </p>

        <div className="mt-5 divide-y divide-[#E2E8F0] dark:divide-slate-800">
          <div className="flex flex-col justify-between gap-3 py-4 first:pt-0 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-medium text-[#1E293B] dark:text-slate-200">
                Theme preference
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                Switch between light mode (default) and dark mode
              </div>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => onUpdateSettings({ theme: 'light' })}
                aria-pressed={settings.theme === 'light'}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  settings.theme === 'light'
                    ? 'bg-white text-[#1E293B] shadow-xs dark:bg-slate-800 dark:text-slate-100'
                    : 'text-[#64748B] hover:text-[#1E293B] dark:text-slate-400'
                }`}
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Light</span>
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                aria-pressed={settings.theme === 'dark'}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  settings.theme === 'dark'
                    ? 'bg-white text-[#1E293B] shadow-xs dark:bg-slate-800 dark:text-slate-100'
                    : 'text-[#64748B] hover:text-[#1E293B] dark:text-slate-400'
                }`}
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-medium text-[#1E293B] dark:text-slate-200">
                Task row density
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                Adjust spacing across task lists
              </div>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-slate-800 dark:bg-slate-950">
              {(['comfortable', 'compact'] as const).map((densityOption) => (
                <button
                  key={densityOption}
                  type="button"
                  disabled={isSaving}
                  onClick={() => onUpdateSettings({ density: densityOption })}
                  aria-pressed={settings.density === densityOption}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                    settings.density === densityOption
                      ? 'bg-white text-[#1E293B] shadow-xs dark:bg-slate-800 dark:text-slate-100'
                      : 'text-[#64748B] hover:text-[#1E293B] dark:text-slate-400'
                  }`}
                >
                  {densityOption}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-medium text-[#1E293B] dark:text-slate-200">
                Default My Tasks layout
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                Choose between structured list rows or grid cards
              </div>
            </div>
            <select
              aria-label="Default My Tasks layout"
              value={settings.defaultView}
              disabled={isSaving}
              onChange={(e) => onUpdateSettings({ defaultView: e.target.value as TaskViewMode })}
              className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#1E293B] focus:border-[#6366F1] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="list">List View</option>
              <option value="grid">Grid View</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 py-4 last:pb-0">
            <div>
              <div className="text-sm font-medium text-[#1E293B] dark:text-slate-200">
                Show completed tasks on Dashboard
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                Include recently completed items in Dashboard recent tasks
              </div>
            </div>
            <input
              type="checkbox"
              aria-label="Show completed tasks on Dashboard"
              checked={settings.showCompletedInDashboard}
              disabled={isSaving}
              onChange={(e) =>
                onUpdateSettings({ showCompletedInDashboard: e.target.checked })
              }
              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#6366F1]"
            />
          </div>
        </div>
      </section>

      {/* Task & Account Defaults */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-semibold text-[#1E293B] dark:text-slate-100">
          Task Defaults & Account
        </h2>
        <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
          Configure defaults for new tasks and manage your active session.
        </p>

        <div className="mt-5 divide-y divide-[#E2E8F0] dark:divide-slate-800">
          <div className="flex flex-col justify-between gap-3 py-4 first:pt-0 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-medium text-[#1E293B] dark:text-slate-200">
                Default task priority
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                Pre-selected priority when creating a new task
              </div>
            </div>
            <select
              aria-label="Default task priority"
              value={settings.defaultPriority}
              disabled={isSaving}
              onChange={(e) =>
                onUpdateSettings({ defaultPriority: e.target.value as TaskPriority })
              }
              className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#1E293B] focus:border-[#6366F1] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <div>
              <div className="text-sm font-medium text-[#1E293B] dark:text-slate-200">
                Due & overdue reminder bell
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                Display active due-date reminder menu in top navigation
              </div>
            </div>
            <input
              type="checkbox"
              aria-label="Due and overdue reminder bell"
              checked={settings.dueReminders}
              disabled={isSaving}
              onChange={(e) => onUpdateSettings({ dueReminders: e.target.checked })}
              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#6366F1]"
            />
          </div>

          <div className="flex flex-col justify-between gap-4 pt-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5 text-xs text-[#64748B] dark:text-slate-400">
              <Monitor className="h-4 w-4" aria-hidden="true" />
              <span>Signed in as {profile.email}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#1E293B] transition-colors hover:bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Switch Account</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#EF4444]/30 bg-white px-3.5 py-2 text-xs font-medium text-[#DC2626] transition-colors hover:bg-red-50 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/30"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
