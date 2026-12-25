import { Animated, Easing, Image, Modal, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors } from '../theme';
import { useLoop } from './motion';

const EASE = Easing.inOut(Easing.ease);
const turn = (value, from, to) => ({ transform: [{ rotate: value.interpolate({ inputRange: [0, 1], outputRange: [from, to] }) }] });

/** Kichik aylanma halqa (tugma ichida, ro'yxat oxirida) */
export const Spinner = ({ size = 20, color = colors.brand }) => {
  const spin = useLoop(800);
  return (
    <Animated.View
      style={[
        { width: size, height: size, borderRadius: size / 2, borderWidth: Math.max(2, size / 9), borderColor: `${color}40`, borderTopColor: color },
        turn(spin, '0deg', '360deg'),
      ]}
    />
  );
};

/** Silkway belgisi: ikki tomonga aylanadigan halqalar va urib turgan logotip */
export const BrandLoader = ({ size = 104, label }) => {
  const { t } = useTranslation();
  const spin = useLoop(1100);
  const slow = useLoop(1900);
  const pulse = useLoop(750, { yoyo: true, easing: EASE });
  const ring = (inset, color, width) => ({
    ...StyleSheet.absoluteFillObject,
    top: inset, left: inset, right: inset, bottom: inset,
    borderRadius: size, borderWidth: width, borderColor: 'transparent', borderTopColor: color, borderRightColor: color,
  });
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label ?? t('common.loading')} style={{ alignItems: 'center', gap: 18 }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <View style={[StyleSheet.absoluteFill, { borderRadius: size, borderWidth: 4, borderColor: 'rgba(255, 102, 0, 0.14)' }]} />
        <Animated.View style={[ring(0, colors.brand, 4), turn(spin, '0deg', '360deg')]} />
        <Animated.View style={[ring(size * 0.11, colors.brandLight, 2), turn(slow, '360deg', '0deg')]} />
        <Animated.View
          style={{
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }),
            transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.04] }) }],
          }}
        >
          <Image source={require('../../assets/adaptive-icon.png')} style={{ width: size * 0.86, height: size * 0.86 }} />
        </Animated.View>
      </View>
      {label && <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>{label}</Text>}
    </View>
  );
};

export const FullScreenLoader = ({ label }) => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary }}>
    <BrandLoader label={label} />
  </View>
);

/** Muhim amal bajarilayotganda ekranni yopadi: tugma ikki marta bosilmaydi */
export const ActionOverlay = ({ visible, label }) => (
  <Modal visible={visible} transparent statusBarTranslucent animationType="fade" onRequestClose={() => {}}>
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(10, 22, 40, 0.88)' }}>
      <BrandLoader label={label} />
    </View>
  </Modal>
);
