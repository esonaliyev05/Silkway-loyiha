import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

// Tebranish faqat telefonda; qo'llab-quvvatlamaydigan qurilmada jimgina o'tib ketadi
const safely = (run) => () => Platform.OS !== 'web' && run().catch(() => {});

export const haptics = {
  tap: safely(() => Haptics.selectionAsync()),
  success: safely(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  error: safely(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
