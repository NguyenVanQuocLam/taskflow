import React, { useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Logo } from '../components/Logo';

interface LoginViewProps {
  defaultEmail?: string;
  isSubmitting: boolean;
  error: string | null;
  onLogin: (email: string, password: string) => Promise<void>;
  onGoRegister: () => void;
  onBackToWorkspace?: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  defaultEmail = 'alex.morgan@taskflow.app',
  isSubmitting,
  error,
  onLogin,
  onGoRegister,
  onBackToWorkspace,
}) => {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('taskflow2026');
  const [fieldError, setFieldError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setFieldError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 4) {
      setFieldError('Password must be at least 4 characters.');
      return;
    }
    setFieldError('');
    await onLogin(email.trim(), password);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <Logo />
          {onBackToWorkspace && (
            <button
              type="button"
              onClick={onBackToWorkspace}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#1E293B] dark:text-slate-400 dark:hover:text-slate-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Workspace</span>
            </button>
          )}
        </div>

        <h1 className="mt-6 font-display text-2xl font-semibold tracking-tight text-[#1E293B] dark:text-slate-100">
          Sign in to TaskFlow
        </h1>
        <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-400">
          Access your daily tasks, upcoming deadlines, and project workspace.
        </p>

        {(error || fieldError) && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/5 px-3.5 py-2.5 text-xs font-medium text-[#DC2626] dark:text-red-400"
          >
            {fieldError || error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#4F46E5] disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B] dark:text-slate-400">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={onGoRegister}
            className="font-medium text-[#6366F1] hover:text-[#4F46E5]"
          >
            Create account
          </button>
        </p>
      </div>
    </div>
  );
};

interface RegisterViewProps {
  isSubmitting: boolean;
  error: string | null;
  onRegister: (name: string, email: string, password: string) => Promise<void>;
  onGoLogin: () => void;
  onBackToWorkspace?: () => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({
  isSubmitting,
  error,
  onRegister,
  onGoLogin,
  onBackToWorkspace,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      setFieldError('Full name must be at least 2 characters.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFieldError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setFieldError('Password must be at least 6 characters.');
      return;
    }
    setFieldError('');
    await onRegister(name.trim(), email.trim(), password);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <Logo />
          {onBackToWorkspace && (
            <button
              type="button"
              onClick={onBackToWorkspace}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#1E293B] dark:text-slate-400 dark:hover:text-slate-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Workspace</span>
            </button>
          )}
        </div>

        <h1 className="mt-6 font-display text-2xl font-semibold tracking-tight text-[#1E293B] dark:text-slate-100">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-400">
          Set up your TaskFlow workspace to organize tasks and deadlines.
        </p>

        {(error || fieldError) && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/5 px-3.5 py-2.5 text-xs font-medium text-[#DC2626] dark:text-red-400"
          >
            {fieldError || error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="register-name"
              className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
            >
              Full name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
            >
              Email
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
            >
              Password
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#4F46E5] disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{isSubmitting ? 'Creating account...' : 'Create Account'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B] dark:text-slate-400">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onGoLogin}
            className="font-medium text-[#6366F1] hover:text-[#4F46E5]"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
};
