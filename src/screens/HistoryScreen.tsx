// Tela de histórico: gráfico semanal/mensal + calendário de humor
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { CartesianChart, Line } from 'victory-native';
import { useMoodStore } from '../stores/moodStore';
import { MoodEntry, MOOD_COLOR } from '../types/mood';
import { getLastNDays, getWeekdayLabel, getMonthDays } from '../utils/date';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
type ViewMode = 'week' | 'month';

export default function HistoryScreen() {
  const { entries } = useMoodStore();
  const [viewMode, setViewMode] = useState<ViewMode>('week');

  const entryMap = useMemo(() => {
    const map = new Map<string, MoodEntry>();
    entries.forEach((e) => map.set(e.date, e));
    return map;
  }, [entries]);

  const chartData = useMemo(() => {
    const days = getLastNDays(viewMode === 'week' ? 7 : 30);
    return days.map((date) => ({
      date,
      label: viewMode === 'week' ? getWeekdayLabel(date) : date.slice(8),
      score: entryMap.get(date)?.score ?? 0,
    }));
  }, [viewMode, entryMap]);

  const average = useMemo(() => {
    const scores = chartData.map((d) => d.score).filter((s) => s > 0);
    if (scores.length === 0) return 0;
    return scores.reduce((a, b) => a + b, 0) / scores.length;
  }, [chartData]);

  const monthDays = useMemo(() => {
    const now = new Date();
    return getMonthDays(now.getFullYear(), now.getMonth());
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Histórico</Text>

      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggle, viewMode === 'week' && styles.toggleActive]}
          onPress={() => setViewMode('week')}
        >
          <Text
            style={[styles.toggleText, viewMode === 'week' && styles.toggleTextActive]}
          >
            Semanal
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggle, viewMode === 'month' && styles.toggleActive]}
          onPress={() => setViewMode('month')}
        >
          <Text
            style={[styles.toggleText, viewMode === 'month' && styles.toggleTextActive]}
          >
            Mensal
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.averageCard}>
        <Text style={styles.averageLabel}>Média do período</Text>
        <Text style={styles.averageValue}>
          {average > 0 ? average.toFixed(1) : '—'}
        </Text>
      </View>

      <View style={styles.chartCard}>
        {chartData.some((d) => d.score > 0) ? (
          <CartesianChart
            data={chartData}
            xKey="label"
            yKeys={['score']}
            domainPadding={{ top: 20, bottom: 10 }}
            axisOptions={{
              tickCount: { x: viewMode === 'week' ? 7 : 10, y: 5 },
              labelColor: '#6B7280',
            }}
          >
            {({ points }) => (
              <Line
                points={points.score}
                color="#6366F1"
                strokeWidth={2.5}
                curveType="natural"
              />
            )}
          </CartesianChart>
        ) : (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyChartText}>Nenhum registro neste período</Text>
          </View>
        )}
      </View>

      <Text style={styles.sectionTitle}>Calendário do mês</Text>
      <View style={styles.calendarGrid}>
        {monthDays.map((date) => {
          const entry = entryMap.get(date);
          const dayNumber = Number(date.slice(8));
          return (
            <View
              key={date}
              style={[
                styles.calendarDay,
                entry && { backgroundColor: MOOD_COLOR[entry.score] },
              ]}
            >
              <Text
                style={[styles.calendarDayText, entry && styles.calendarDayTextActive]}
              >
                {dayNumber}
              </Text>
              {entry && <Text style={styles.calendarEmoji}>{entry.emoji}</Text>}
            </View>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>Registros recentes</Text>
      {entries.slice(0, 10).map((entry) => (
        <View key={entry.id} style={styles.entryRow}>
          <Text style={styles.entryEmoji}>{entry.emoji}</Text>
          <View style={styles.entryInfo}>
            <Text style={styles.entryDate}>{entry.date}</Text>
            {entry.note ? (
              <Text style={styles.entryNote} numberOfLines={1}>
                {entry.note}
              </Text>
            ) : null}
          </View>
          <View
            style={[
              styles.entryScoreBadge,
              { backgroundColor: MOOD_COLOR[entry.score] },
            ]}
          >
            <Text style={styles.entryScoreText}>{entry.score}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '700', color: '#111827', marginBottom: 20 },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: '#E5E7EB',
    borderRadius: 10,
    padding: 3,
    marginBottom: 16,
  },
  toggle: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  toggleActive: { backgroundColor: '#FFFFFF' },
  toggleText: { fontSize: 14, color: '#6B7280', fontWeight: '500' },
  toggleTextActive: { color: '#111827', fontWeight: '600' },
  averageCard: {
    backgroundColor: '#EEF2FF',
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    marginBottom: 16,
  },
  averageLabel: { fontSize: 13, color: '#6366F1', marginBottom: 4 },
  averageValue: { fontSize: 36, fontWeight: '800', color: '#4338CA' },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    height: 220,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  emptyChart: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyChartText: { color: '#9CA3AF', fontSize: 14 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 24,
  },
  calendarDay: {
    width: (SCREEN_WIDTH - 40 - 6 * 6) / 7,
    aspectRatio: 1,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  calendarDayText: { fontSize: 12, color: '#6B7280' },
  calendarDayTextActive: { color: '#FFFFFF', fontWeight: '700' },
  calendarEmoji: { fontSize: 10, marginTop: 1 },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  entryEmoji: { fontSize: 24, marginRight: 12 },
  entryInfo: { flex: 1 },
  entryDate: { fontSize: 14, fontWeight: '600', color: '#111827' },
  entryNote: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  entryScoreBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  entryScoreText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
