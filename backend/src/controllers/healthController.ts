import type { Request, Response } from 'express';
import { getSupabaseClient, hasServiceRoleKey } from '../config/supabase.js';

export async function getHealth(_req: Request, res: Response): Promise<void> {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('tasks').select('id').limit(1);
    res.json({
      ok: !error,
      service: 'taskflow-backend',
      supabase: {
        connected: !error,
        serviceRoleConfigured: hasServiceRoleKey(),
        ...(error ? { error: error.message } : {}),
      },
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      service: 'taskflow-backend',
      supabase: {
        connected: false,
        serviceRoleConfigured: hasServiceRoleKey(),
        error: err instanceof Error ? err.message : 'Supabase check failed',
      },
    });
  }
}
