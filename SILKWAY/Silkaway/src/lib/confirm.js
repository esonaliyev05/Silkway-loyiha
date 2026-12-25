import { Alert, Platform } from 'react-native';
import i18n from '../i18n';

/** Tasdiqlash oynasi: ha bosilsa true. (Alert web'da ishlamaydi) */
export const confirm = (message) =>
  Platform.OS === 'web'
    ? Promise.resolve(window.confirm(message))
    : new Promise((resolve) => {
        Alert.alert(
          '',
          message,
          [
            { text: i18n.t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
            { text: i18n.t('common.confirm'), style: 'destructive', onPress: () => resolve(true) },
          ],
          { cancelable: true, onDismiss: () => resolve(false) }
        );
      });
