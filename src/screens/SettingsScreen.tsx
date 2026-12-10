// Tela de configurações: lembrete diário, biometria e backup
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useMoodStore } from '../stores/moodStore';
import {
  requestNotificationPermissions,
  scheduleDailyReminder,
  cancelAllReminders,
} from '../services/notificationService';
import {
  isBiometricAvailable,
  authenticateWithBiometrics,
} from '../services/biometricService';

export default function SettingsScreen() {
  const { settings, updateSettings } = useMoodStore();
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    if (settings.biometricsEnabled) {
      isBiometricAvailable().then((available) => {
        if (!available) {
          updateSettings({ biometricsEnabled: false });
          Alert.alert(
            'Biometria indisponível',
            'Seu dispositivo não possui biometria configurada.',
          );
        }
      });
    }
  }, []);

  const handleToggleReminder = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert(
          'Permissão negada',
          'Habilite notificações nas configurações do sistema.',
        );
        return;
      }
      const [h, m] = (settings.reminderTime ?? '20:00').split(':').map(Number);
      await scheduleDailyReminder(h, m);
    } else {
      await cancelAllReminders();
    }
    updateSettings({ reminderEnabled: value });
  };

  const handleTimeChange = async (_: any, date?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (!date) return;
    const time = `${String(date.getHours()).padStart(2, '0')}:${String(
      date.getMinutes(),
    ).padStart(2, '0')}`;
    updateSettings({ reminderTime: time });
    if (settings.reminderEnabled) {
      await scheduleDailyReminder(date.getHours(), date.getMinutes());
    }
  };

  const handleToggleBiometrics = async (value: boolean) => {
    if (value) {
      const available = await isBiometricAvailable();
      if (!available) {
        Alert.alert('Indisponível', 'Biometria não configurada no dispositivo.');
        return;
      }
      const auth = await authenticateWithBiometrics();
      if (!auth) return;
    }
    updateSettings({ biometricsEnabled: value });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Configurações</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Lembrete diário</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Ativar lembrete</Text>
          <Switch
            value={settings.reminderEnabled}
            onValueChange={handleToggleReminder}
            trackColor={{ true: '#6366F1' }}
          />
        </View>
        {settings.reminderEnabled && (
          <TouchableOpacity
            style={styles.row}
            onPress={() => setShowTimePicker(true)}
          >
            <Text style={styles.rowLabel}>Horário</Text>
            <Text style={styles.rowValue}>{settings.reminderTime}</Text>
          </TouchableOpacity>
        )}
        {showTimePicker && (
          <DateTimePicker
            value={new Date()}
            mode="time"
            is24Hour
            onChange={handleTimeChange}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Segurança</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Proteger com biometria</Text>
          <Switch
            value={settings.biometricsEnabled}
            onValueChange={handleToggleBiometrics}
            trackColor={{ true: '#6366F1' }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Backup</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Backup na nuvem</Text>
          <Switch
            value={settings.cloudBackupEnabled}
            onValueChange={(v) => updateSettings({ cloudBackupEnabled: v })}
            trackColor={{ true: '#6366F1' }}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '700', color: '#111827', marginBottom: 24 },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  rowLabel: { fontSize: 15, color: '#111827' },
  rowValue: { fontSize: 15, color: '#6366F1', fontWeight: '600' },
});
