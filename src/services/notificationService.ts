// Agendamento de lembrete diário com expo-notifications
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: true },
  });
  return status === 'granted';
}

export async function scheduleDailyReminder(
  hour: number,
  minute: number,
): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();

  await Notifications.setNotificationCategoryAsync('DAILY_REMINDER', [
    {
      identifier: 'SNOOZE_ACTION',
      buttonTitle: 'Lembrar em 2h',
      options: { isDestructive: false, isAuthenticationRequired: false },
    },
  ]);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Como foi seu dia? 🌙',
      body: 'Registre seu humor no Diário e acompanhe seus padrões.',
      sound: true,
      categoryIdentifier: 'DAILY_REMINDER',
    },
    trigger: {
      hour,
      minute,
      repeats: true,
      ...(Platform.OS === 'android' && { channelId: 'daily-reminder' }),
    } as Notifications.DailyTriggerInput,
  });
}

export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
