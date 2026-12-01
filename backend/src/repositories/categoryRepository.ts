import crypto from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from '../config/supabase.js';
import type { CategoryRecord } from '../types/task.js';
import { mapSupabaseError } from '../utils/supabaseErrors.js';
import { HttpError } from '../utils/validation.js';

interface CategoryRow {
  id: string;
  name: string;
  color: string | null;
  created_at: string;
}

function mapRowToCategory(row: CategoryRow): CategoryRecord {
  return {
    id: row.id,
    name: row.name,
    color: row.color || '#6366F1',
    createdAt: row.created_at,
  };
}

export class CategoryRepository {
  private get client(): SupabaseClient {
    return getSupabaseClient();
  }

  async listCategories(): Promise<CategoryRecord[]> {
    const { data, error } = await this.client
      .from('categories')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      throw mapSupabaseError(error, 'list categories');
    }
    return ((data ?? []) as CategoryRow[]).map(mapRowToCategory);
  }

  async createCategory(name: string, color = '#6366F1'): Promise<CategoryRecord> {
    const { data, error } = await this.client
      .from('categories')
      .insert({
        id: crypto.randomUUID(),
        name,
        color,
      })
      .select('*')
      .single();

    if (error) {
      throw mapSupabaseError(error, 'create category');
    }
    return mapRowToCategory(data as CategoryRow);
  }

  async updateCategory(id: string, patch: { name?: string; color?: string }): Promise<CategoryRecord> {
    const payload: Record<string, unknown> = {};
    if (patch.name !== undefined) payload.name = patch.name;
    if (patch.color !== undefined) payload.color = patch.color;

    const { data, error } = await this.client
      .from('categories')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      throw mapSupabaseError(error, 'update category');
    }
    return mapRowToCategory(data as CategoryRow);
  }

  async deleteCategory(id: string): Promise<void> {
    const { data, error } = await this.client
      .from('categories')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) {
      throw mapSupabaseError(error, 'delete category');
    }
    if (!data || data.length === 0) {
      throw new HttpError(404, 'Category not found.', 'NOT_FOUND');
    }
  }
}

export const categoryRepository = new CategoryRepository();
