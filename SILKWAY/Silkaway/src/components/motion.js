import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable } from 'react-native';

/** Animatsiyalar telefonda UI oqimida (native driver) ishlaydi, web'da bunday drayver yo'q */
export const useNativeDriver = Platform.OS !== 'web';
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled().then((value) => (reduceMotion = value), () => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => (reduceMotion = value));
/** Telefon sozlamasida "harakatni kamaytirish" yoqilganmi */
export const isMotionReduced = () => reduceMotion;

export const useValue = (initial) => useState(() => new Animated.Value(initial))[0];

export const spring = (value, toValue, config) =>
  Animated.spring(value, { toValue, speed: 28, bounciness: 8, useNativeDriver, ...config });
export const timing = (value, toValue, config) =>
  Animated.timing(value, { toValue, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver, ...config });

/** Bosilganda sal kichrayadigan tugma/karta */
export const PressScale = ({ style, scaleTo = 0.96, onPressIn, onPressOut, ...props }) => {
  const scale = useValue(1);
  return (
    <AnimatedPressable
      onPressIn={(e) => {
        if (!isMotionReduced()) spring(scale, scaleTo).start();
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        spring(scale, 1).start();
        onPressOut?.(e);
      }}
      style={[style, { transform: [{ scale }] }]}
      {...props}
    />
  );
};

/** Paydo bo'lishda pastdan yumshoq chiqadi. index: ro'yxatda navbatma-navbat chiqishi uchun */
export const FadeIn = ({ index = 0, distance = 14, style, children }) => {
  const progress = useValue(isMotionReduced() ? 1 : 0);
  useEffect(() => {
    const animation = timing(progress, 1, { duration: 380, delay: Math.min(index, 8) * 45 });
    animation.start();
    return () => animation.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- faqat birinchi chiqishda
  }, []);
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] });
  return <Animated.View style={[style, { opacity: progress, transform: [{ translateY }] }]}>{children}</Animated.View>;
};

/** trigger o'zgarganda bir "sakraydi" (savat belgisi, yurakcha) */
export const Bounce = ({ trigger, style, children }) => {
  const scale = useValue(1);
  const previous = useRef(trigger);
  useEffect(() => {
    if (previous.current === trigger) return;
    previous.current = trigger;
    if (isMotionReduced()) return;
    Animated.sequence([timing(scale, 1.35, { duration: 120 }), spring(scale, 1, { speed: 14, bounciness: 14 })]).start();
  }, [trigger, scale]);
  return <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>;
};

/** Kichkinadan kattalashib chiqadi (muvaffaqiyat belgisi) */
export const PopIn = ({ style, children }) => {
  const scale = useValue(isMotionReduced() ? 1 : 0);
  useEffect(() => {
    spring(scale, 1, { speed: 8, bounciness: 14 }).start();
  }, [scale]);
  return <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>;
};

/** 0 dan 1 gacha uzluksiz aylanadigan qiymat */
export const useLoop = (duration, { yoyo = false, easing = Easing.linear } = {}) => {
  const value = useValue(0);
  useEffect(() => {
    const go = (toValue) => Animated.timing(value, { toValue, duration, easing, useNativeDriver });
    const loop = Animated.loop(yoyo ? Animated.sequence([go(1), go(0)]) : go(1));
    loop.start();
    return () => loop.stop();
  }, [value, duration, yoyo, easing]);
  return value;
};
