// ============================================================
// Motor de insights: correlações humor × tags, padrões semanais
// ============================================================
import { MoodEntry, MoodTag, Insight } from '../types/mood';
import { generateId } from '../utils/id';

export function generateInsights(entries: MoodEntry[]): Insight[] {
  const insights: Insight[] = [];

  if (entries.length < 5) {
    insights.push({
      id: generateId(),
      type: 'tendencia',
      title: 'Continue registrando!',
      description: `Você já tem ${entries.length} registro${
        entries.length > 1 ? 's' : ''
      }. Com pelo menos 5, começaremos a identificar padrões no seu humor.`,
      confidence: entries.length / 5,
      relatedTags: [],
      generatedAt: new Date().toISOString(),
    });
    return insights;
  }

  const globalAverage =
    entries.reduce((sum, e) => sum + e.score, 0) / entries.length;

  // ---- 1. Correlação humor × tags ----
  const allTags = Array.from(
    new Set(entries.flatMap((e) => e.tags)),
  ) as MoodTag[];

  for (const tag of allTags) {
    const withTag = entries.filter((e) => e.tags.includes(tag));
    const withoutTag = entries.filter((e) => !e.tags.includes(tag));
    if (withTag.length < 3 || withoutTag.length < 3) continue;

    const avgWith =
      withTag.reduce((s, e) => s + e.score, 0) / withTag.length;
    const avgWithout =
      withoutTag.reduce((s, e) => s + e.score, 0) / withoutTag.length;
    const diff = avgWith - avgWithout;

    if (Math.abs(diff) >= 0.4) {
      insights.push({
        id: generateId(),
        type: 'correlacao',
        title:
          diff > 0
            ? `"${tag}" está associado a dias melhores`
            : `"${tag}" tende a coincidir com dias difíceis`,
        description: `Nos ${withTag.length} dias com a tag "${tag}", sua média foi ${avgWith.toFixed(
          1,
        )} vs. ${avgWithout.toFixed(
          1,
        )} nos outros dias. Seu humor ${diff > 0 ? 'melhora' : 'piora'} nesses dias.`,
        confidence: Math.min(withTag.length / 10, 1),
        relatedTags: [tag],
        generatedAt: new Date().toISOString(),
      });
    }
  }

  // ---- 2. Padrão semanal ----
  const weekdayScores: Record<number, number[]> = {};
  entries.forEach((e) => {
    const [y, m, d] = e.date.split('-').map(Number);
    const weekday = new Date(y, m - 1, d).getDay();
    if (!weekdayScores[weekday]) weekdayScores[weekday] = [];
    weekdayScores[weekday].push(e.score);
  });

  const weekdayAvgs = Object.entries(weekdayScores)
    .filter(([, scores]) => scores.length >= 2)
    .map(([day, scores]) => ({
      day: Number(day),
      avg: scores.reduce((a, b) => a + b, 0) / scores.length,
      count: scores.length,
    }));

  if (weekdayAvgs.length >= 3) {
    const best = weekdayAvgs.reduce((a, b) => (a.avg > b.avg ? a : b));
    const worst = weekdayAvgs.reduce((a, b) => (a.avg < b.avg ? a : b));
    const names = [
      'domingo',
      'segunda',
      'terça',
      'quarta',
      'quinta',
      'sexta',
      'sábado',
    ];

    insights.push({
      id: generateId(),
      type: 'padrao',
      title: `Você fica melhor às ${names[best.day]}s`,
      description: `Sua média às ${names[best.day]}s é ${best.avg.toFixed(
        1,
      )}, a mais alta da semana. Já às ${names[worst.day]}s, a média cai para ${worst.avg.toFixed(
        1,
      )}.`,
      confidence: Math.min(
        weekdayAvgs.reduce((s, w) => s + w.count, 0) / 20,
        1,
      ),
      relatedTags: [],
      generatedAt: new Date().toISOString(),
    });
  }

  // ---- 3. Consistência ----
  const last7 = entries.filter((e) => {
    const diff =
      (Date.now() - new Date(e.date).getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 7;
  });

  if (last7.length >= 5) {
    insights.push({
      id: generateId(),
      type: 'tendencia',
      title: 'Registro consistente! 🎯',
      description: `Você registrou seu humor em ${last7.length} dos últimos 7 dias. A consistência ajuda a identificar padrões mais precisos.`,
      confidence: 0.9,
      relatedTags: [],
      generatedAt: new Date().toISOString(),
    });
  }

  return insights.sort((a, b) => b.confidence - a.confidence);
}
