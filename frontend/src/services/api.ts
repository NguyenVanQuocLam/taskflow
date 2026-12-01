import type { Task, TaskFormInput, UserProfile, UserSettings } from '../types/task';

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');
const TOKEN_STORAGE_KEY = 'taskflow_access_token';

function getStoredToken(): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(TOKEN_STORAGE_KEY) : null;
  } catch {
    return null;
  }
}

function setStoredToken(token: string | undefined | null): void {
  try {
    if (typeof window === 'undefined') return;
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function requestJson<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const errorMessage =
      data &&
      typeof data === 'object' &&
      'error' in data &&
      typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed with status ${response.status}`;
    throw new ApiError(errorMessage, response.status);
  }

  return data as T;
}

export interface BootstrapResponse {
  authenticated: boolean;
  profile: UserProfile;
  settings: UserSettings;
  tasks: Task[];
}

export interface AuthResponse {
  authenticated: boolean;
  accessToken?: string;
  profile: UserProfile;
  settings: UserSettings;
}

export const taskApi = {
  bootstrap: () => requestJson<BootstrapResponse>('/api/bootstrap'),

  createTask: (input: TaskFormInput) =>
    requestJson<{ task: Task }>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  updateTask: (id: string, patch: Partial<TaskFormInput>) =>
    requestJson<{ task: Task }>(`/api/tasks/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteTask: (id: string) =>
    requestJson<{ deletedId: string }>(`/api/tasks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  updateSettings: (payload: {
    profile?: Partial<UserProfile>;
    settings?: Partial<UserSettings>;
  }) =>
    requestJson<{ profile: UserProfile; settings: UserSettings }>('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  login: async (payload: { email: string; password: string }) => {
    const res = await requestJson<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.accessToken) {
      setStoredToken(res.accessToken);
    }
    return res;
  },

  register: async (payload: { name: string; email: string; password: string }) => {
    const res = await requestJson<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.accessToken) {
      setStoredToken(res.accessToken);
    }
    return res;
  },

  logout: async () => {
    const res = await requestJson<{ authenticated: boolean }>('/api/auth/logout', {
      method: 'POST',
    });
    setStoredToken(null);
    return res;
  },
};
