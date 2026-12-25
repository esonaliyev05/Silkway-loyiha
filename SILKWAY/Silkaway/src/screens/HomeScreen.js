import { useState } from 'react';
import { Image, RefreshControl, ScrollView, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HeroCarousel from '../components/HeroCarousel';
import { FadeIn, PressScale } from '../components/motion';
import ProductCard from '../components/ProductCard';
import { CategorySkeleton, ProductGridSkeleton } from '../components/skeletons';
import { ErrorMessage, IconButton, Screen, styles, Txt } from '../components/ui';
import { queryClient } from '../lib/queryClient';
import { productService } from '../services/productService';
import { useAuthStore } from '../store/useAuthStore';
import { colors, radius } from '../theme';

const CATEGORY_ICONS = { smartphone: 'phone-portrait', clothing: 'shirt', home: 'home', beauty: 'sparkles', sports: 'barbell' };

const Section = ({ title, params, navigation, horizontal }) => {
  const { t } = useTranslation();
  const { data, error, refetch } = useQuery({ queryKey: ['products', params], queryFn: () => productService.getProducts(params) });
  if (error) return <ErrorMessage error={error} onRetry={refetch} />;
  if (data?.items.length === 0) return null;
  return (
    <View style={{ gap: 12 }}>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <Txt bold size={18}>{title}</Txt>
        <PressScale accessibilityRole="button" hitSlop={8} onPress={() => navigation.navigate('Catalog', { filters: params })} style={styles.row}>
          <Txt bold size={12} style={{ color: colors.brand }}>{t('home.viewAll')}</Txt>
          <Feather name="arrow-right" size={13} color={colors.brand} />
        </PressScale>
      </View>
      {!data ? (
        <ProductGridSkeleton count={horizontal ? 2 : 4} />
      ) : horizontal ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 16, paddingBottom: 10 }}>
          {data.items.map((p, i) => <ProductCard key={p.id} product={p} index={i} style={{ width: 168 }} />)}
        </ScrollView>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {data.items.map((p, i) => <ProductCard key={p.id} product={p} index={i} style={{ width: '47%', flexGrow: 1 }} />)}
        </View>
      )}
    </View>
  );
};

const HomeScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: productService.getCategories });

  const refresh = async () => {
    setIsRefreshing(true);
    await Promise.all([queryClient.invalidateQueries({ queryKey: ['categories'] }), queryClient.invalidateQueries({ queryKey: ['products'] })]);
    setIsRefreshing(false);
  };
  const canSell = !user || user.role === 'customer';
  const slides = [
    { kicker: t('home.heroTag'), title: `${t('home.heroTitle1')} ${t('home.heroTitle2')}`, text: t('home.heroDesc'), action: t('home.startShopping'), onPress: () => navigation.navigate('Catalog'), icon: 'shopping-bag', gradient: ['#0A1628', '#1E3A63'] },
    { kicker: t('home.discounts'), title: t('home.warehousePromoTitle'), text: t('home.warehousePromoDesc'), action: t('home.flashDeals'), onPress: () => navigation.navigate('Catalog', { filters: { discountOnly: true } }), icon: 'zap', gradient: ['#7C2D12', '#C2410C'] },
    ...(canSell ? [{ kicker: t('nav.becomeSeller'), title: t('home.sellerPromoTitle'), text: t('home.sellerPromoDesc'), action: t('nav.becomeSeller'), onPress: () => navigation.navigate(user ? 'Seller' : 'Login'), icon: 'trending-up', gradient: ['#0A1628', '#065F46'] }] : []),
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={['#0A1628', '#14294A']} style={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 18, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl, gap: 14 }}>
        <View style={[styles.row, { gap: 11 }]}>
          <Image source={require('../../assets/adaptive-icon.png')} style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: '#FFFFFF14' }} />
          <View style={{ flex: 1 }}>
            <Txt size={11} style={{ color: '#B3C7E3' }}>{t('mobile.hello')}{user ? ',' : ''}</Txt>
            <Txt bold size={17} numberOfLines={1} style={{ color: '#FFFFFF' }}>{user?.name ?? 'Silkway Express'}</Txt>
          </View>
          <IconButton icon="heart" label={t('favorites.title')} color="#FFFFFF" onPress={() => navigation.navigate('Favorites')} style={{ backgroundColor: '#FFFFFF1F' }} />
          <IconButton icon="truck" label={t('nav.trackPackage')} color="#FFFFFF" onPress={() => navigation.navigate('Tracking')} style={{ backgroundColor: '#FFFFFF1F' }} />
        </View>
        <PressScale
          scaleTo={0.98}
          accessibilityRole="search"
          accessibilityLabel={t('common.search')}
          onPress={() => navigation.navigate('Catalog', { focusSearch: Date.now() })}
          style={[styles.input, styles.row, { borderColor: '#FFFFFF' }]}
        >
          <Feather name="search" size={17} color={colors.brand} />
          <Txt numberOfLines={1} style={{ color: colors.faint, flex: 1 }}>{t('nav.searchPlaceholder')}</Txt>
        </PressScale>
      </LinearGradient>

      <Screen style={{ gap: 22 }} refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={colors.brand} colors={[colors.brand]} />}>
        <FadeIn><HeroCarousel slides={slides} /></FadeIn>
        <View style={{ gap: 12 }}>
          <Txt bold size={18}>{t('home.popularCategories')}</Txt>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 14, paddingHorizontal: 16 }}>
            {categories ? categories.map((c, i) => (
              <FadeIn key={c.id} index={i}>
                <PressScale accessibilityRole="button" accessibilityLabel={c.name} onPress={() => navigation.navigate('Catalog', { filters: { category: c.slug } })} style={{ width: 78, alignItems: 'center', gap: 7 }}>
                  <View style={[styles.card, { width: 62, height: 62, padding: 0, alignItems: 'center', justifyContent: 'center' }]}>
                    <Ionicons name={CATEGORY_ICONS[c.icon] ?? 'pricetags'} size={26} color={colors.brand} />
                  </View>
                  <Txt bold size={11} numberOfLines={2} style={{ textAlign: 'center' }}>{c.name}</Txt>
                </PressScale>
              </FadeIn>
            )) : <CategorySkeleton />}
          </ScrollView>
        </View>
        <Section horizontal title={t('home.flashDeals')} params={{ discountOnly: true, limit: 8 }} navigation={navigation} />
        <Section title={t('home.recommendedForYou')} params={{ sortBy: 'popular', limit: 8 }} navigation={navigation} />
      </Screen>
    </View>
  );
};

export default HomeScreen;
