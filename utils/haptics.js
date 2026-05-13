import { Platform } from 'react-native';

export const hapticMedium = () => {
  if (Platform.OS === 'web') return;
  import('expo-haptics').then(({ impactAsync, ImpactFeedbackStyle }) =>
    impactAsync(ImpactFeedbackStyle.Medium).catch(() => {})
  );
};

export const hapticSuccess = () => {
  if (Platform.OS === 'web') return;
  import('expo-haptics').then(({ notificationAsync, NotificationFeedbackType }) =>
    notificationAsync(NotificationFeedbackType.Success).catch(() => {})
  );
};
