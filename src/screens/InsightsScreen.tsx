// Tela de insights com cards gerados pelo motor de correlações
import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useMoodStore } from '../stores/moodStore';
import { generateInsights } from '../services/insightsEngine';
import { Insight } from '../types/mood';

export default function InsightsScreen() {
  const { entries, hasHydrated } = useMoodStore();
  const insights = useMemo(() => generateInsights(entries), [entries]);

  if (!hasHydrated) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Insights</Text>
      <Text style={styles.subtitle}>Padrões identificados nos seus registros</Text>

      {insights.map((insight) => (
        <InsightCard key={insight.id} insight={insight} />
      ))}
    </ScrollView>
  );
}

function InsightCard({ insight }: { insight: Insight }) {
  const emoji =
    insight.type === 'correlacao' ? '🔗' : insight.type === 'padrao' ? '📅' : '📈';

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardEmoji}>{emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{insight.title}</Text>
          <Text style={styles.cardConfidence}>
            Confiança: {Math.round(insight.confidence * 100)}%
          </Text>
        </View>
      </View>
      <Text style={styles.cardDescription}>{insight.description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 20, paddingBottom: 40 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 14, color: '#6B7280', marginTop: 4, marginBottom: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeader: { flexDirection: 'row', marginBottom: 10 },
  cardEmoji: { fontSize: 24, marginRight: 10 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#111827' },
  cardConfidence: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  cardDescription: { fontSize: 13, color: '#6B7280', lineHeight: 19 },
});
