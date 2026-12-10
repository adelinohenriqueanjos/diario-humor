// ============================================================
// Store principal com persistência via MMKV
// ============================================================
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MMKV } from 'react-native-mmkv';
import {
  MoodEntry,
  AppSettings,
  MoodScore,
  MoodTag,
  MOOD_EMOJI,
} from '../types/mood';
import { generateId } from '../utils/id';

const mmkv = new MMKV({ id: 'mood-diary-storage' });

const zustandStorage = {
  setItem: (name: string, value: string) => mmkv.set(name, value),
  getItem: (name: string) => mmkv.getString(name) ?? null,
  removeItem: (name: string) => mmkv.delete(name),
};

interface MoodState {
  entries: MoodEntry[];
  settings: AppSettings;
  hasHydrated: boolean;

  upsertEntry: (
    date: string,
    score: MoodScore,
    note: string,
    tags: MoodTag[],
  ) => void;
  removeEntry: (id: string) => void;
  getEntryByDate: (date: string) => MoodEntry | undefined;
  updateSettings: (partial: Partial<AppSettings>) => void;
  setHasHydrated: (value: boolean) => void;
}

export const useMoodStore = create<MoodState>()(
  persist(
    (set, get) => ({
      entries: [],
      settings: {
        reminderTime: '20:00',
        reminderEnabled: true,
        biometricsEnabled: false,
        cloudBackupEnabled: false,
        theme: 'system',
      },
      hasHydrated: false,

      upsertEntry: (date, score, note, tags) => {
        const existing = get().entries.find((e) => e.date === date);
        const now = new Date().toISOString();

        if (existing) {
          set((state) => ({
            entries: state.entries.map((e) =>
              e.id === existing.id
                ? {
                    ...e,
                    score,
                    emoji: MOOD_EMOJI[score],
                    note,
                    tags,
                    updatedAt: now,
                  }
                : e,
            ),
          }));
        } else {
          const newEntry: MoodEntry = {
            id: generateId(),
            date,
            score,
            emoji: MOOD_EMOJI[score],
            note,
            tags,
            createdAt: now,
            updatedAt: now,
          };
          set((state) => ({
            entries: [newEntry, ...state.entries].sort((a, b) =>
              b.date.localeCompare(a.date),
            ),
          }));
        }
      },

      removeEntry: (id) =>
        set((state) => ({
          entries: state.entries.filter((e) => e.id !== id),
        })),

      getEntryByDate: (date) =>
        get().entries.find((e) => e.date === date),

      updateSettings: (partial) =>
        set((state) => ({
          settings: { ...state.settings, ...partial },
        })),

      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: 'mood-store',
      storage: createJSONStorage(() => zustandStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
