// Backup opcional no Supabase (offline-first)
import { createClient } from '@supabase/supabase-js';
import { MoodEntry } from '../types/mood';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const supabase = createClient(supabaseUrl, supabaseKey);

export async function backupEntries(
  entries: MoodEntry[],
  userId: string,
): Promise<{ success: boolean; error?: string }> {
  const rows = entries.map((e) => ({ ...e, user_id: userId }));
  const { error } = await supabase
    .from('mood_entries')
    .upsert(rows, { onConflict: 'id' });
  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function restoreEntries(userId: string): Promise<MoodEntry[]> {
  const { data, error } = await supabase
    .from('mood_entries')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false });
  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    date: row.date,
    score: row.score,
    emoji: row.emoji,
    note: row.note,
    tags: row.tags,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}
