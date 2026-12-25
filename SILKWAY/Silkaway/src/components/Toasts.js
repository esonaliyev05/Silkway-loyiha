import { useEffect } from 'react';
import { Animated, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { haptics } from '../lib/haptics';
import { useToastStore } from '../store/useToastStore';
import { colors, radius } from '../theme';
import { isMotionReduced, PressScale, spring, useValue } from './motion';
import { Txt } from './ui';

const ICONS = { success: ['check-circle', '#34D399'], error: ['alert-circle', '#FB7185'], info: ['info', '#60A5FA'] };

const Toast = ({ toast, onClose }) => {
  const [icon, color] = ICONS[toast.type] ?? ICONS.info;
  const progress = useValue(isMotionReduced() ? 1 : 0);
  useEffect(() => {
    spring(progress, 1, { bounciness: 6 }).start();
    haptics[toast.type]?.();
  }, [progress, toast.type]);
  return (
    <Animated.View style={{ opacity: progress, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] }) }] }}>
      <PressScale
        accessibilityRole="alert"
        onPress={onClose}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.primary, borderWidth: 1, borderColor: colors.primaryLight, borderRadius: radius.md, padding: 13, boxShadow: '0px 10px 24px rgba(10, 22, 40, 0.28)' }}
      >
        <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: `${color}26`, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name={icon} size={17} color={color} />
        </View>
        <Txt style={{ color: '#FFFFFF', flex: 1 }}>{toast.message}</Txt>
      </PressScale>
    </Animated.View>
  );
};

const Toasts = () => {
  const { toasts, removeToast } = useToastStore();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ position: 'absolute', top: insets.top + 8, left: 12, right: 12, gap: 8, pointerEvents: 'box-none' }}>
      {toasts.slice(-2).map((toast) => <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />)}
    </View>
  );
};

export default Toasts;
