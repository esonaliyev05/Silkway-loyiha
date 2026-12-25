import { useEffect } from 'react';
import { Animated, Easing, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { CANCELLED, ORDER_STAGES } from '../store/useOrderStore';
import { colors } from '../theme';
import { isMotionReduced, timing, useLoop, useValue } from './motion';

export const progressOf = (status) => Math.max(0, ORDER_STAGES.indexOf(status)) / (ORDER_STAGES.length - 1);

/** Holat o'zgarganda silliq to'ladigan chiziq. truck: ustida yetkazish mashinasi yuradi */
export const OrderProgress = ({ status, truck }) => {
  const { t } = useTranslation();
  const target = progressOf(status);
  const progress = useValue(0);
  const isCancelled = status === CANCELLED;
  useEffect(() => {
    // Kenglik foizda, shuning uchun native driver ishlatilmaydi
    timing(progress, target, { duration: isMotionReduced() ? 0 : 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start();
  }, [progress, target]);
  const width = progress.interpolate({ inputRange: [0, 1], outputRange: ['4%', '100%'] });
  const height = truck ? 8 : 5;

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={t(`orderStatus.${status}`)}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(target * 100) }}
      style={truck && { paddingTop: 34, paddingHorizontal: 16 }}
    >
      <View style={{ height, borderRadius: height, backgroundColor: colors.border }}>
        <Animated.View style={{ width: isCancelled ? '100%' : width, height, borderRadius: height, backgroundColor: isCancelled ? colors.danger : target === 1 ? colors.success : colors.brand }} />
        {truck && !isCancelled && (
          <Animated.View style={{ position: 'absolute', top: -34, left: width, marginLeft: -16, alignItems: 'center' }}>
            <View style={{ width: 32, height: 26, borderRadius: 9, backgroundColor: target === 1 ? colors.success : colors.brand, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name={target === 1 ? 'check' : 'truck'} size={15} color="#FFFFFF" />
            </View>
          </Animated.View>
        )}
      </View>
    </View>
  );
};

/** Joriy bosqich atrofida kengayib yo'qoladigan halqa */
export const PulseRing = ({ size = 30, color = colors.brand }) => {
  const pulse = useLoop(1500, { easing: Easing.out(Easing.ease) });
  return (
    <Animated.View
      style={{
        position: 'absolute', width: size, height: size, borderRadius: size, backgroundColor: color, pointerEvents: 'none',
        opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] }),
        transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.8] }) }],
      }}
    />
  );
};
