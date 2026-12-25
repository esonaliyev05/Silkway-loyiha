import { useEffect, useState } from 'react';
import { Animated, useWindowDimensions, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FullScreenLoader } from './src/components/Loader';
import { Bounce, isMotionReduced, spring, useValue } from './src/components/motion';
import Toasts from './src/components/Toasts';
import { Txt } from './src/components/ui';
import { useRealtime } from './src/hooks/useRealtime';
import { loadLanguage } from './src/i18n';
import { queryClient } from './src/lib/queryClient';
import { loadServer } from './src/lib/server';
import { IS_PREVIEW } from './src/config';
import CartScreen from './src/screens/CartScreen';
import CatalogScreen from './src/screens/CatalogScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import FavoritesScreen from './src/screens/FavoritesScreen';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import ProductScreen from './src/screens/ProductScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import SellerProductScreen from './src/screens/SellerProductScreen';
import ServerScreen from './src/screens/ServerScreen';
import SellerScreen from './src/screens/SellerScreen';
import TrackingScreen from './src/screens/TrackingScreen';
import { useAuthStore } from './src/store/useAuthStore';
import { useCartStore } from './src/store/useCartStore';
import { useDeliveryStore } from './src/store/useDeliveryStore';
import { useFavoritesStore } from './src/store/useFavoritesStore';
import { useOrderStore } from './src/store/useOrderStore';
import { haptics } from './src/lib/haptics';
import { colors, shadow } from './src/theme';

// Til va sessiya tayyor bo'lguncha splash ekrani turadi
SplashScreen.preventAutoHideAsync().catch(() => {});

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: colors.brand, background: colors.background } };
const header = { headerStyle: { backgroundColor: colors.primary }, headerTintColor: '#FFFFFF', headerTitleStyle: { fontWeight: '700' } };

const TABS = [
  { name: 'Home', component: HomeScreen, icon: 'home', title: 'mobile.tabHome' },
  { name: 'Catalog', component: CatalogScreen, icon: 'grid', title: 'mobile.tabCatalog' },
  { name: 'Cart', component: CartScreen, icon: 'shopping-cart', title: 'mobile.tabCart' },
  { name: 'Orders', component: OrdersScreen, icon: 'package', title: 'mobile.tabOrders' },
  { name: 'Profile', component: ProfileScreen, icon: 'user', title: 'mobile.tabProfile' },
];

/** Faol bo'lim belgisi ko'tariladi, savat soni o'zgarganda sakraydi */
const TabIcon = ({ name, focused, color, count = 0 }) => {
  const active = useValue(focused ? 1 : 0);
  useEffect(() => {
    if (isMotionReduced()) active.setValue(focused ? 1 : 0);
    else spring(active, focused ? 1 : 0, { bounciness: 10 }).start();
  }, [active, focused]);
  return (
    <View style={{ width: 48, height: 30, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ position: 'absolute', width: 48, height: 30, borderRadius: 15, backgroundColor: colors.brandSoft, opacity: active, transform: [{ scaleX: active.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }} />
      <Animated.View style={{ transform: [{ scale: active.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }] }}>
        <Feather name={name} size={20} color={color} />
      </Animated.View>
      {count > 0 && (
        <Bounce trigger={count} style={{ position: 'absolute', top: -5, right: 0, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, backgroundColor: colors.brand, borderWidth: 1.5, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
          <Txt bold size={10} style={{ color: '#FFFFFF', lineHeight: 13 }}>{count > 99 ? '99+' : count}</Txt>
        </Bounce>
      )}
    </View>
  );
};

const Tabs = () => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const cartCount = useCartStore((s) => s.items.reduce((sum, item) => sum + item.quantity, 0));
  return (
    <Tab.Navigator
      screenListeners={{ tabPress: haptics.tap }}
      screenOptions={{
        ...header,
        animation: 'shift',
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { height: 64 + insets.bottom, paddingTop: 6, borderTopWidth: 0, ...shadow.raised },
        // Kutubxona yon tomondan joy qoldiradi: tor ekranda "Buyurtmalar" kesilmasin
        tabBarLabel: ({ color, children }) => <Txt bold size={width < 360 ? 9 : 10} numberOfLines={1} style={{ color, lineHeight: 14, marginHorizontal: -5, maxWidth: '120%' }}>{children}</Txt>,
      }}
    >
      {TABS.map(({ name, component, icon, title }) => (
        <Tab.Screen
          key={name}
          name={name}
          component={component}
          options={{
            title: t(title),
            headerShown: name !== 'Home',
            tabBarIcon: ({ color, focused }) => <TabIcon name={icon} color={color} focused={focused} count={name === 'Cart' ? cartCount : 0} />,
          }}
        />
      ))}
    </Tab.Navigator>
  );
};

const Root = () => {
  const { t } = useTranslation();
  const isInitializing = useAuthStore((s) => s.isInitializing);
  const userId = useAuthStore((s) => s.user?.id);
  useRealtime();

  // Foydalanuvchi almashganda uning savati, sevimlilari va buyurtmalari yuklanadi
  useEffect(() => {
    if (!userId) return undefined;
    useCartStore.getState().fetchCart();
    useFavoritesStore.getState().fetchFavorites();
    useOrderStore.getState().fetchOrders();
    return () => {
      [useCartStore, useFavoritesStore, useOrderStore].forEach((store) => store.getState().reset());
      queryClient.removeQueries({ queryKey: ['seller'] });
    };
  }, [userId]);

  if (isInitializing) {
    return <FullScreenLoader label="Silkway Express" />;
  }
  return (
    <NavigationContainer theme={theme} documentTitle={{ formatter: (options) => `${options?.title ?? ''} | Silkway` }}>
      <Stack.Navigator screenOptions={{ ...header, headerBackButtonDisplayMode: 'minimal', animation: 'slide_from_right' }}>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false, title: 'Silkway' }} />
        <Stack.Screen name="Product" component={ProductScreen} options={{ title: '' }} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: t('checkout.title') }} />
        <Stack.Screen name="Tracking" component={TrackingScreen} options={{ title: t('nav.trackPackage') }} />
        <Stack.Screen name="Favorites" component={FavoritesScreen} options={{ title: t('favorites.title') }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: t('nav.login'), animation: 'slide_from_bottom' }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ title: t('nav.register'), animation: 'fade' }} />
        <Stack.Screen name="Seller" component={SellerScreen} options={{ title: t('seller.title') }} />
        <Stack.Screen name="SellerProduct" component={SellerProductScreen} options={({ route }) => ({ title: t(route.params?.product ? 'seller.edit' : 'seller.add') })} />
        {IS_PREVIEW && <Stack.Screen name="Server" component={ServerScreen} options={{ title: t('server.title') }} />}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Til birinchi so'rovlardan oldin tayyor bo'lishi kerak: mahsulot matnlari shu tilda keladi
    Promise.all([loadLanguage(), loadServer()]).finally(() => {
      setIsReady(true);
      SplashScreen.hideAsync().catch(() => {});
      useAuthStore.getState().init();
      useDeliveryStore.getState().fetchDelivery();
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        {isReady ? <Root /> : <View style={{ flex: 1, backgroundColor: colors.primary }} />}
        <Toasts />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
