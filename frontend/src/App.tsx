import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import {
  type AuthScreen,
  type NavSection,
  type Task,
  type TaskFormInput,
  type TaskStatus,
  type UserProfile,
  type UserSettings,
} from './types/task';
import { DEFAULT_USER_PROFILE, DEFAULT_USER_SETTINGS } from './data/seedData';
import { getLocalTodayISO } from './utils/taskLogic';
import { ApiError, taskApi } from './services/api';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { TaskModal } from './components/TaskModal';
import { ConfirmDeleteDialog } from './components/ConfirmDeleteDialog';
import { DashboardSkeleton, TaskListSkeleton } from './components/Skeletons';
import { ToastContainer, type ToastMessage } from './components/Toast';
import { DashboardView } from './views/DashboardView';
import { MyTasksView } from './views/MyTasksView';
import { TodayView } from './views/TodayView';
import { UpcomingView } from './views/UpcomingView';
import { CompletedView } from './views/CompletedView';
import { SettingsView } from './views/SettingsView';
import { LoginView, RegisterView } from './views/AuthViews';

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  tasks: 'My Tasks',
  today: 'Today',
  upcoming: 'Upcoming',
  completed: 'Completed',
  settings: 'Settings',
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [authenticated, setAuthenticated] = useState(true);
  const [authScreen, setAuthScreen] = useState<AuthScreen>('none');

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isSavingTask, setIsSavingTask] = useState(false);
  const [modalServerError, setModalServerError] = useState<string | null>(null);

  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [busyTaskIds, setBusyTaskIds] = useState<Set<string>>(new Set());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const todayISO = getLocalTodayISO();

  const pushToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.filter((t) => t.message !== message), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadWorkspace = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await taskApi.bootstrap();
      setTasks(data.tasks);
      setProfile(data.profile);
      setSettings(data.settings);
      setAuthenticated(data.authenticated);
      if (!data.authenticated) {
        setAuthScreen('login');
      }
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Unable to load your workspace. Please check your connection and try again.';
      setLoadError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const setTaskBusy = (taskId: string, busy: boolean) => {
    setBusyTaskIds((prev) => {
      const next = new Set(prev);
      if (busy) next.add(taskId);
      else next.delete(taskId);
      return next;
    });
  };

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setModalServerError(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setModalServerError(null);
    setModalOpen(true);
  };

  const handleSaveTask = async (input: TaskFormInput, taskId?: string) => {
    setIsSavingTask(true);
    setModalServerError(null);
    try {
      if (taskId) {
        const { task } = await taskApi.updateTask(taskId, input);
        setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
        pushToast('success', 'Task updated');
      } else {
        const { task } = await taskApi.createTask(input);
        setTasks((prev) => [task, ...prev]);
        pushToast('success', 'Task created');
      }
      setModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to save task.';
      setModalServerError(msg);
      pushToast('error', msg);
    } finally {
      setIsSavingTask(false);
    }
  };

  const handleChangeStatus = async (task: Task, status: TaskStatus) => {
    setTaskBusy(task.id, true);
    try {
      const { task: updated } = await taskApi.updateTask(task.id, { status });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      if (status === 'completed') {
        pushToast('success', 'Task marked as completed');
      } else if (task.status === 'completed') {
        pushToast('success', 'Task restored to active list');
      } else {
        pushToast('success', 'Task status updated');
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to update task status.';
      pushToast('error', msg);
    } finally {
      setTaskBusy(task.id, false);
    }
  };

  const handleToggleComplete = (task: Task) => {
    const nextStatus: TaskStatus = task.status === 'completed' ? 'pending' : 'completed';
    handleChangeStatus(task, nextStatus);
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      await taskApi.deleteTask(taskToDelete.id);
      setTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id));
      pushToast('success', 'Task deleted');
      setTaskToDelete(null);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to delete task.';
      pushToast('error', msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSaveProfile = async (nextProfile: Partial<UserProfile>) => {
    setIsSavingSettings(true);
    try {
      const res = await taskApi.updateSettings({ profile: nextProfile });
      setProfile(res.profile);
      setSettings(res.settings);
      pushToast('success', 'Profile updated');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to save profile.';
      pushToast('error', msg);
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleUpdateSettings = async (nextSettings: Partial<UserSettings>) => {
    setIsSavingSettings(true);
    try {
      const res = await taskApi.updateSettings({ settings: nextSettings });
      setProfile(res.profile);
      setSettings(res.settings);
      pushToast('success', 'Preferences saved');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to update preferences.';
      pushToast('error', msg);
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleLogin = async (email: string, password: string) => {
    setIsAuthSubmitting(true);
    setAuthError(null);
    try {
      const res = await taskApi.login({ email, password });
      setAuthenticated(res.authenticated);
      setProfile(res.profile);
      setSettings(res.settings);
      setAuthScreen('none');
      setActiveSection('dashboard');
      pushToast('success', `Signed in as ${res.profile.name}`);
    } catch (err) {
      setAuthError(err instanceof ApiError ? err.message : 'Sign in failed.');
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleRegister = async (name: string, email: string, password: string) => {
    setIsAuthSubmitting(true);
    setAuthError(null);
    try {
      const res = await taskApi.register({ name, email, password });
      setAuthenticated(res.authenticated);
      setProfile(res.profile);
      setSettings(res.settings);
      setAuthScreen('none');
      setActiveSection('dashboard');
      pushToast('success', 'Account created');
    } catch (err) {
      setAuthError(err instanceof ApiError ? err.message : 'Registration failed.');
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await taskApi.logout();
      setAuthenticated(false);
      setAuthError(null);
      setAuthScreen('login');
      pushToast('success', 'Signed out');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to sign out.';
      pushToast('error', msg);
    }
  };

  const handleTopSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim() && (activeSection === 'dashboard' || activeSection === 'settings')) {
      setActiveSection('tasks');
    }
  };

  const handleSelectSection = (section: NavSection) => {
    setActiveSection(section);
    if (section === 'tasks') {
      setSelectedProject('all');
    }
  };

  const handleSelectProject = (project: string) => {
    setSelectedProject(project);
    setActiveSection('tasks');
  };

  if (authScreen === 'login') {
    return (
      <>
        <LoginView
          defaultEmail={profile.email}
          isSubmitting={isAuthSubmitting}
          error={authError}
          onLogin={handleLogin}
          onGoRegister={() => {
            setAuthError(null);
            setAuthScreen('register');
          }}
          onBackToWorkspace={
            authenticated
              ? () => {
                  setAuthError(null);
                  setAuthScreen('none');
                }
              : undefined
          }
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (authScreen === 'register') {
    return (
      <>
        <RegisterView
          isSubmitting={isAuthSubmitting}
          error={authError}
          onRegister={handleRegister}
          onGoLogin={() => {
            setAuthError(null);
            setAuthScreen('login');
          }}
          onBackToWorkspace={
            authenticated
              ? () => {
                  setAuthError(null);
                  setAuthScreen('none');
                }
              : undefined
          }
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const pageTitle =
    activeSection === 'tasks' && selectedProject !== 'all'
      ? `My Tasks · ${selectedProject}`
      : SECTION_TITLES[activeSection];

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#1E293B] dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        selectedProject={selectedProject}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        tasks={tasks}
        profile={profile}
        onSelectSection={handleSelectSection}
        onSelectProject={handleSelectProject}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenLogin={() => {
          setAuthError(null);
          setAuthScreen('login');
        }}
        onOpenRegister={() => {
          setAuthError(null);
          setAuthScreen('register');
        }}
        onSignOut={handleSignOut}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          pageTitle={pageTitle}
          searchQuery={searchQuery}
          tasks={tasks}
          todayISO={todayISO}
          profile={profile}
          dueRemindersEnabled={settings.dueReminders}
          onSearchChange={handleTopSearchChange}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onAddTask={handleOpenCreateModal}
          onNavigateToday={() => setActiveSection('today')}
          onNavigateSettings={() => setActiveSection('settings')}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {isLoading ? (
            activeSection === 'dashboard' ? (
              <DashboardSkeleton />
            ) : (
              <TaskListSkeleton rows={6} />
            )
          ) : loadError ? (
            <div
              role="alert"
              className="mx-auto max-w-lg rounded-xl border border-[#EF4444]/30 bg-white p-8 text-center dark:border-red-900/50 dark:bg-slate-900"
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-[#EF4444]/10 text-[#EF4444]">
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-base font-semibold text-[#1E293B] dark:text-slate-100">
                Could not load tasks
              </h2>
              <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-400">{loadError}</p>
              <button
                type="button"
                onClick={loadWorkspace}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-medium text-white hover:bg-[#4F46E5]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          ) : (
            <>
              {activeSection === 'dashboard' && (
                <DashboardView
                  tasks={tasks}
                  todayISO={todayISO}
                  settings={settings}
                  busyTaskIds={busyTaskIds}
                  onToggleComplete={handleToggleComplete}
                  onChangeStatus={handleChangeStatus}
                  onEditTask={handleOpenEditModal}
                  onRequestDelete={setTaskToDelete}
                  onAddTask={handleOpenCreateModal}
                  onNavigate={handleSelectSection}
                />
              )}

              {activeSection === 'tasks' && (
                <MyTasksView
                  tasks={tasks}
                  todayISO={todayISO}
                  settings={settings}
                  searchQuery={searchQuery}
                  selectedProject={selectedProject}
                  busyTaskIds={busyTaskIds}
                  onSearchChange={setSearchQuery}
                  onProjectChange={setSelectedProject}
                  onToggleComplete={handleToggleComplete}
                  onChangeStatus={handleChangeStatus}
                  onEditTask={handleOpenEditModal}
                  onRequestDelete={setTaskToDelete}
                  onAddTask={handleOpenCreateModal}
                />
              )}

              {activeSection === 'today' && (
                <TodayView
                  tasks={tasks}
                  todayISO={todayISO}
                  searchQuery={searchQuery}
                  settings={settings}
                  busyTaskIds={busyTaskIds}
                  onToggleComplete={handleToggleComplete}
                  onChangeStatus={handleChangeStatus}
                  onEditTask={handleOpenEditModal}
                  onRequestDelete={setTaskToDelete}
                  onAddTask={handleOpenCreateModal}
                />
              )}

              {activeSection === 'upcoming' && (
                <UpcomingView
                  tasks={tasks}
                  todayISO={todayISO}
                  searchQuery={searchQuery}
                  settings={settings}
                  busyTaskIds={busyTaskIds}
                  onToggleComplete={handleToggleComplete}
                  onChangeStatus={handleChangeStatus}
                  onEditTask={handleOpenEditModal}
                  onRequestDelete={setTaskToDelete}
                  onAddTask={handleOpenCreateModal}
                />
              )}

              {activeSection === 'completed' && (
                <CompletedView
                  tasks={tasks}
                  todayISO={todayISO}
                  searchQuery={searchQuery}
                  busyTaskIds={busyTaskIds}
                  onSearchChange={setSearchQuery}
                  onRestoreTask={(task) => handleChangeStatus(task, 'pending')}
                  onRequestDelete={setTaskToDelete}
                />
              )}

              {activeSection === 'settings' && (
                <SettingsView
                  profile={profile}
                  settings={settings}
                  isSaving={isSavingSettings}
                  onSaveProfile={handleSaveProfile}
                  onUpdateSettings={handleUpdateSettings}
                  onOpenLogin={() => {
                    setAuthError(null);
                    setAuthScreen('login');
                  }}
                  onSignOut={handleSignOut}
                />
              )}
            </>
          )}
        </main>
      </div>

      <TaskModal
        open={modalOpen}
        editingTask={editingTask}
        defaultPriority={settings.defaultPriority}
        defaultProject={selectedProject}
        isSaving={isSavingTask}
        serverError={modalServerError}
        onClose={() => {
          if (!isSavingTask) {
            setModalOpen(false);
            setEditingTask(null);
          }
        }}
        onSubmit={handleSaveTask}
      />

      <ConfirmDeleteDialog
        task={taskToDelete}
        isDeleting={isDeleting}
        onCancel={() => {
          if (!isDeleting) setTaskToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
