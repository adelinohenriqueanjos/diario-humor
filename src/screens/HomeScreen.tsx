// Tela principal: check-in diário de humor com emojis, nota e tags
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { useMoodStore } from '../stores/moodStore';
import { MoodScore, MoodTag, MOOD_EMOJI, MOOD_LABEL } from '../types/mood';
import { getTodayISO, formatDateLabel } from '../utils/date';

const AVAILABLE_TAGS: { key: MoodTag; label: string; emoji: string }[] = [
  { key: 'trabalho', label: 'Trabalho', emoji: '💼' },
  { key: 'família', label: 'Família', emoji: '👨‍👩‍👧' },
  { key: 'sono', label: 'Sono', emoji: '😴' },
  { key: 'exercício', label: 'Exercício', emoji: '🏃' },
  { key: 'alimentação', label: 'Alimentação', emoji: '🥗' },
  { key: 'lazer', label: 'Lazer', emoji: '🎮' },
  { key: 'social', label: 'Social', emoji: '💬' },
  { key: 'saúde', label: 'Saúde', emoji: '🩺' },
];

const SCORES: MoodScore[] = [1, 2, 3, 4, 5];

export default function HomeScreen() {
  const navigation = useNavigation();
  const { upsertEntry, getEntryByDate } = useMoodStore();
  const today = getTodayISO();
  const existing = getEntryByDate(today);

  const [selectedScore, setSelectedScore] = useState<MoodScore | null>(
    existing?.score ?? null,
  );
  const [note, setNote] = useState(existing?.note ?? '');
  const [selectedTags, setSelectedTags] = useState<MoodTag[]>(
    existing?.tags ?? [],
  );
  const [saved, setSaved] = useState(!!existing);

  const emojiScale = useSharedValue(1);
  const animatedEmojiStyle = useAnimatedStyle(() => ({
    transform: [{ scale: emojiScale.value }],
  }));

  const handleSelectScore = useCallback(
    (score: MoodScore) => {
      setSelectedScore(score);
      setSaved(false);
      emojiScale.value = withSpring(1.3, { damping: 8 }, () => {
        emojiScale.value = withSpring(1, { damping: 8 });
      });
    },
    [emojiScale],
  );

  const toggleTag = useCallback((tag: MoodTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
    setSaved(false);
  }, []);

  const handleSave = useCallback(() => {
    if (!selectedScore) {
      Alert.alert('Atenção', 'Selecione como você está se sentindo hoje.');
      return;
    }
    upsertEntry(today, selectedScore, note.trim(), selectedTags);
    setSaved(true);
    Alert.alert('Registrado! ✅', 'Seu humor de hoje foi salvo.');
  }, [selectedScore, note, selectedTags, today, upsertEntry]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.dateLabel}>{formatDateLabel(today)}</Text>
      <Text style={styles.title}>Como você está hoje?</Text>

      <View style={styles.emojiRow}>
        {SCORES.map((score) => {
          const isSelected = selectedScore === score;
          return (
            <TouchableOpacity
              key={score}
              onPress={() => handleSelectScore(score)}
              style={[styles.emojiButton, isSelected && styles.emojiButtonSelected]}
              activeOpacity={0.7}
            >
              <Animated.Text
                style={[styles.emoji, isSelected && animatedEmojiStyle]}
              >
                {MOOD_EMOJI[score]}
              </Animated.Text>
              <Text
                style={[styles.emojiLabel, isSelected && styles.emojiLabelSelected]}
              >
                {MOOD_LABEL[score]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>Nota do dia</Text>
      <TextInput
        style={styles.noteInput}
        placeholder="Escreva como foi seu dia..."
        placeholderTextColor="#9CA3AF"
        multiline
        numberOfLines={4}
        value={note}
        onChangeText={(text) => {
          setNote(text);
          setSaved(false);
        }}
        textAlignVertical="top"
      />

      <Text style={styles.sectionTitle}>O que influenciou?</Text>
      <View style={styles.tagsContainer}>
        {AVAILABLE_TAGS.map(({ key, label, emoji }) => {
          const isSelected = selectedTags.includes(key);
          return (
            <TouchableOpacity
              key={key}
              onPress={() => toggleTag(key)}
              style={[styles.tag, isSelected && styles.tagSelected]}
              activeOpacity={0.7}
            >
              <Text style={styles.tagEmoji}>{emoji}</Text>
              <Text style={[styles.tagLabel, isSelected && styles.tagLabelSelected]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={[styles.saveButton, saved && styles.saveButtonSaved]}
        onPress={handleSave}
        activeOpacity={0.8}
      >
        <Text style={styles.saveButtonText}>
          {saved ? '✅ Salvo' : existing ? 'Atualizar registro' : 'Salvar registro'}
        </Text>
      </TouchableOpacity>

      <View style={styles.shortcuts}>
        <TouchableOpacity
          style={styles.shortcutButton}
          onPress={() => navigation.navigate('History' as never)}
        >
          <Text style={styles.shortcutText}>📊 Ver histórico</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.shortcutButton}
          onPress={() => navigation.navigate('Insights' as never)}
        >
          <Text style={styles.shortcutText}>💡 Insights</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 20, paddingBottom: 40 },
  dateLabel: {
    fontSize: 14,
    color: '#6B7280',
    textTransform: 'capitalize',
    marginBottom: 4,
  },
  title: { fontSize: 26, fontWeight: '700', color: '#111827', marginBottom: 24 },
  emojiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  emojiButton: {
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 60,
  },
  emojiButtonSelected: { borderColor: '#6366F1', backgroundColor: '#EEF2FF' },
  emoji: { fontSize: 32 },
  emojiLabel: { fontSize: 10, color: '#9CA3AF', marginTop: 4 },
  emojiLabelSelected: { color: '#6366F1', fontWeight: '600' },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 10,
  },
  noteInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#111827',
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 24,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 28,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  tagSelected: { backgroundColor: '#EEF2FF', borderColor: '#6366F1' },
  tagEmoji: { fontSize: 14, marginRight: 6 },
  tagLabel: { fontSize: 13, color: '#6B7280' },
  tagLabelSelected: { color: '#6366F1', fontWeight: '600' },
  saveButton: {
    backgroundColor: '#6366F1',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  saveButtonSaved: { backgroundColor: '#22C55E' },
  saveButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  shortcuts: { flexDirection: 'row', gap: 12 },
  shortcutButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  shortcutText: { fontSize: 14, color: '#374151', fontWeight: '500' },
});
