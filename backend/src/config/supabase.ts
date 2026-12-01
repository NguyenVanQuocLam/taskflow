import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { assertSupabaseConfigured, env } from './env.js';

let cachedAdminClient: SupabaseClient | null = null;
let cachedPublicClient: SupabaseClient | null = null;

/**
 * Returns the backend Supabase client.
 * Prefers SUPABASE_SERVICE_ROLE_KEY / SUPABASE_SECRET_KEY so server-side
 * operations are not blocked by RLS, and falls back to the publishable/anon key.
 */
export function getSupabaseClient(): SupabaseClient {
  if (cachedAdminClient) {
    return cachedAdminClient;
  }
  assertSupabaseConfigured();
  const key = env.supabaseServiceRoleKey || env.supabaseAnonKey;
  cachedAdminClient = createClient(env.supabaseUrl, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return cachedAdminClient;
}

/**
 * Returns a public-key Supabase client suitable for Supabase Auth flows
 * (signInWithPassword, signUp, signOut) or scoped user-JWT requests.
 */
export function getSupabaseAuthClient(accessToken?: string): SupabaseClient {
  assertSupabaseConfigured();
  const key = env.supabaseAnonKey || env.supabaseServiceRoleKey;

  if (!accessToken && cachedPublicClient) {
    return cachedPublicClient;
  }

  const client = createClient(env.supabaseUrl, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    ...(accessToken
      ? {
          global: {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        }
      : {}),
  });

  if (!accessToken) {
    cachedPublicClient = client;
  }
  return client;
}

export function hasServiceRoleKey(): boolean {
  return Boolean(env.supabaseServiceRoleKey);
}
