import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Folder,
  LayoutDashboard,
  ListTodo,
  LogIn,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserPlus,
  X,
} from 'lucide-react';
import { PROJECTS, type NavSection, type Task, type UserProfile } from '../types/task';
import { Avatar } from './Avatar';
import { Logo } from './Logo';

interface SidebarProps {
  activeSection: NavSection;
  selectedProject: string;
  collapsed: boolean;
  mobileOpen: boolean;
  tasks: Task[];
  profile: UserProfile;
  onSelectSection: (section: NavSection) => void;
  onSelectProject: (project: string) => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'My Tasks', icon: ListTodo },
  { id: 'today', label: 'Today', icon: CalendarDays },
  { id: 'upcoming', label: 'Upcoming', icon: CalendarClock },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  selectedProject,
  collapsed,
  mobileOpen,
  tasks,
  profile,
  onSelectSection,
  onSelectProject,
  onToggleCollapse,
  onCloseMobile,
  onOpenLogin,
  onOpenRegister,
  onSignOut,
}) => {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [accountMenuOpen]);

  const projectCounts = PROJECTS.reduce<Record<string, number>>((acc, proj) => {
    acc[proj] = tasks.filter((t) => t.project === proj && t.status !== 'completed').length;
    return acc;
  }, {});

  const sidebarBody = (isMobileDrawer: boolean) => {
    const isCollapsed = !isMobileDrawer && collapsed;

    return (
      <div className="flex h-full flex-col bg-white dark:bg-slate-950">
        <div
          className={`flex h-16 items-center border-b border-[#E2E8F0] px-4 dark:border-slate-800 ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <Logo collapsed={isCollapsed} />

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B] dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#1E293B] lg:flex dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {NAV_ITEMS.slice(0, 5).map((item) => {
              const Icon = item.icon;
              const isActive =
                activeSection === item.id &&
                !(item.id === 'tasks' && selectedProject !== 'all');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectSection(item.id);
                    if (isMobileDrawer) onCloseMobile();
                  }}
                  title={isCollapsed ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isCollapsed ? 'justify-center px-2' : ''
                  } ${
                    isActive
                      ? 'bg-[#6366F1]/10 text-[#4F46E5] dark:bg-[#6366F1]/20 dark:text-indigo-300'
                      : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B] dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {!isCollapsed && <span>{item.label}</span>}
                </button>
              );
            })}
          </div>

          {!isCollapsed && (
            <div className="mt-7">
              <div className="px-3 text-xs font-semibold tracking-wide text-[#64748B] dark:text-slate-500">
                Projects
              </div>
              <div className="mt-2 space-y-0.5">
                {PROJECTS.map((proj) => {
                  const isActive = activeSection === 'tasks' && selectedProject === proj;
                  return (
                    <button
                      key={proj}
                      type="button"
                      onClick={() => {
                        onSelectProject(proj);
                        if (isMobileDrawer) onCloseMobile();
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                        isActive
                          ? 'bg-[#6366F1]/10 font-medium text-[#4F46E5] dark:bg-[#6366F1]/20 dark:text-indigo-300'
                          : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B] dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Folder className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{proj}</span>
                      </span>
                      <span className="text-xs tabular-nums text-[#94A3B8] dark:text-slate-500">
                        {projectCounts[proj]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-7 border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                onSelectSection('settings');
                if (isMobileDrawer) onCloseMobile();
              }}
              title={isCollapsed ? 'Settings' : undefined}
              aria-current={activeSection === 'settings' ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                isCollapsed ? 'justify-center px-2' : ''
              } ${
                activeSection === 'settings'
                  ? 'bg-[#6366F1]/10 text-[#4F46E5] dark:bg-[#6366F1]/20 dark:text-indigo-300'
                  : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B] dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>Settings</span>}
            </button>
          </div>
        </nav>

        <div
          ref={accountRef}
          className="relative border-t border-[#E2E8F0] p-3 dark:border-slate-800"
        >
          {accountMenuOpen && (
            <div
              role="menu"
              className="absolute bottom-16 left-3 right-3 z-40 rounded-xl border border-[#E2E8F0] bg-white py-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAccountMenuOpen(false);
                  onSelectSection('settings');
                  if (isMobileDrawer) onCloseMobile();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-[#1E293B] hover:bg-[#F8FAFC] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Settings className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                <span>Account settings</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAccountMenuOpen(false);
                  onOpenLogin();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-[#1E293B] hover:bg-[#F8FAFC] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogIn className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                <span>Switch account / Sign in</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAccountMenuOpen(false);
                  onOpenRegister();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-[#1E293B] hover:bg-[#F8FAFC] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <UserPlus className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                <span>Create account</span>
              </button>
              <div className="my-1 border-t border-[#E2E8F0] dark:border-slate-800" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAccountMenuOpen(false);
                  onSignOut();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-[#DC2626] hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setAccountMenuOpen((prev) => !prev)}
            aria-expanded={accountMenuOpen}
            aria-label="Open account menu"
            className={`flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-[#F8FAFC] dark:hover:bg-slate-900 ${
              isCollapsed ? 'justify-center' : 'justify-between'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Avatar src={profile.avatarUrl} name={profile.name} size="sm" />
              {!isCollapsed && (
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-[#1E293B] dark:text-slate-100">
                    {profile.name}
                  </div>
                  <div className="truncate text-xs text-[#64748B] dark:text-slate-400">
                    {profile.role}
                  </div>
                </div>
              )}
            </div>
            {!isCollapsed && (
              <ChevronDown className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden shrink-0 border-r border-[#E2E8F0] bg-white transition-[width] duration-200 md:sticky md:top-0 md:block md:h-screen dark:border-slate-800 dark:bg-slate-950 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {sidebarBody(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] border-r border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-950">
            {sidebarBody(true)}
          </div>
        </div>
      )}
    </>
  );
};
