// ============================================================
// Tipos de domínio do Diário de Humor
// ============================================================

/** Escala de humor: 1 (muito ruim) a 5 (muito bom) */
export type MoodScore = 1 | 2 | 3 | 4 | 5;

/** Tags contextuais que o usuário pode associar ao dia */
export type MoodTag =
  | 'trabalho'
  | 'família'
  | 'sono'
  | 'exercício'
  | 'alimentação'
  | 'lazer'
  | 'social'
  | 'saúde';

/** Registro diário de humor */
export interface MoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  score: MoodScore;
  emoji: string;
  note: string;
  tags: MoodTag[];
  createdAt: string;
  updatedAt: string;
}

/** Configurações do aplicativo */
export interface AppSettings {
  reminderTime: string | null;
  reminderEnabled: boolean;
  biometricsEnabled: boolean;
  cloudBackupEnabled: boolean;
  theme: 'light' | 'dark' | 'system';
}

/** Insight gerado pelo motor de correlações */
export interface Insight {
  id: string;
  type: 'correlacao' | 'tendencia' | 'padrao';
  title: string;
  description: string;
  confidence: number;
  relatedTags: MoodTag[];
  generatedAt: string;
}

export const MOOD_EMOJI: Record<MoodScore, string> = {
  1: '😢',
  2: '😕',
  3: '😐',
  4: '🙂',
  5: '😄',
};

export const MOOD_LABEL: Record<MoodScore, string> = {
  1: 'Muito ruim',
  2: 'Ruim',
  3: 'Neutro',
  4: 'Bom',
  5: 'Ótimo',
};

export const MOOD_COLOR: Record<MoodScore, string> = {
  1: '#EF4444',
  2: '#F97316',
  3: '#EAB308',
  4: '#22C55E',
  5: '#10B981',
};
