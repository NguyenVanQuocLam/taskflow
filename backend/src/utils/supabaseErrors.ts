import type { PostgrestError } from '@supabase/supabase-js';
import { HttpError } from '../utils/validation.js';

export function isMissingTableError(error: PostgrestError | null | undefined): boolean {
  return Boolean(error && (error.code === 'PGRST205' || error.code === '42P01'));
}

export function extractMissingColumn(error: PostgrestError | null | undefined): string | null {
  if (!error) return null;
  if (error.code === 'PGRST204' && error.message) {
    const match = error.message.match(/Could not find the '([^']+)' column/);
    if (match?.[1]) return match[1];
  }
  if (error.code === '42703' && error.message) {
    const match = error.message.match(/column [^.]+\.([^\s]+) does not exist/);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function mapSupabaseError(error: PostgrestError, context: string): HttpError {
  if (error.code === '42501') {
    return new HttpError(
      403,
      `Supabase RLS blocked ${context}. Configure SUPABASE_SERVICE_ROLE_KEY in backend/.env or update RLS policies.`,
      'RLS_DENIED'
    );
  }
  if (isMissingTableError(error)) {
    return new HttpError(
      503,
      `Database table missing while trying to ${context}. Run backend/supabase/schema.sql in Supabase SQL Editor.`,
      'SCHEMA_MISSING'
    );
  }
  if (error.code === '22P02') {
    return new HttpError(400, `Invalid identifier or field format while trying to ${context}.`, 'INVALID_INPUT');
  }
  if (error.code === '23505') {
    return new HttpError(409, `Duplicate record conflict while trying to ${context}.`, 'CONFLICT');
  }
  if (error.code === 'PGRST116') {
    return new HttpError(404, 'Record not found.', 'NOT_FOUND');
  }
  return new HttpError(500, error.message || `Database error during ${context}.`, error.code);
}
