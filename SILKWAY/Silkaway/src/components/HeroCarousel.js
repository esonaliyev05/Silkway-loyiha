import { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { colors, radius } from '../theme';
import { isMotionReduced, useNativeDriver, useValue } from './motion';
import { Button, Txt } from './ui';

const HEIGHT = 232;

/** slides: [{ kicker, title, text, action, onPress, icon, gradient }] */
const HeroCarousel = ({ slides }) => {
  const { i18n } = useTranslation();
  const scroller = useRef(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const scrollX = useValue(0);

  // Har sahifadan keyin vaqt qaytadan boshlanadi: qo'lda surilganda darhol sakrab ketmaydi
  useEffect(() => {
    if (!width || isMotionReduced()) return undefined;
    const timer = setTimeout(() => scroller.current?.scrollTo({ x: ((page + 1) % slides.length) * width, animated: true }), 5500);
    return () => clearTimeout(timer);
  }, [page, width, slides.length]);

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: HEIGHT, borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.primary }}>
      {width > 0 && (
        <Animated.ScrollView
          key={i18n.language}
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
            useNativeDriver,
            listener: (e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width)),
          })}
        >
          {slides.map((slide, i) => (
            <LinearGradient key={slide.title} colors={slide.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width, height: HEIGHT, padding: 22, justifyContent: 'center', gap: 8 }}>
              <Animated.View
                style={{
                  position: 'absolute', right: -14, bottom: -14, opacity: 0.16,
                  transform: [{ translateX: scrollX.interpolate({ inputRange: [(i - 1) * width, i * width, (i + 1) * width], outputRange: [90, 0, -90] }) }],
                }}
              >
                <Feather name={slide.icon} size={150} color="#FFFFFF" />
              </Animated.View>
              <Txt bold size={11} style={{ color: '#FFD0AE' }}>{slide.kicker}</Txt>
              <Txt bold size={20} numberOfLines={3} style={{ color: '#FFFFFF', lineHeight: 25, maxWidth: '92%' }}>{slide.title}</Txt>
              <Txt size={12} numberOfLines={2} style={{ color: '#D9E3F1', lineHeight: 17, maxWidth: '84%' }}>{slide.text}</Txt>
              <Button title={slide.action} onPress={slide.onPress} style={{ alignSelf: 'flex-start', minHeight: 40, marginTop: 4, marginBottom: 10 }} />
            </LinearGradient>
          ))}
        </Animated.ScrollView>
      )}
      <View style={{ position: 'absolute', bottom: 12, left: 22, flexDirection: 'row', gap: 6, pointerEvents: 'none' }}>
        {slides.map((slide, i) => {
          const range = [(i - 1) * (width || 1), i * (width || 1), (i + 1) * (width || 1)];
          return (
            <Animated.View
              key={slide.title}
              style={{
                width: 16, height: 4, borderRadius: 2, backgroundColor: '#FFFFFF',
                opacity: scrollX.interpolate({ inputRange: range, outputRange: [0.35, 1, 0.35], extrapolate: 'clamp' }),
                transform: [{ scaleX: scrollX.interpolate({ inputRange: range, outputRange: [0.5, 1, 0.5], extrapolate: 'clamp' }) }],
              }}
            />
          );
        })}
      </View>
    </View>
  );
};

export default HeroCarousel;
