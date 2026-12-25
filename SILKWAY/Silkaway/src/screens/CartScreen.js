import { useEffect } from 'react';
import { Animated, FlatList, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Bounce, FadeIn, PressScale, timing, useValue } from '../components/motion';
import Photo from '../components/Photo';
import RequireLogin from '../components/RequireLogin';
import { CartItemSkeleton, ListSkeleton } from '../components/skeletons';
import { Button, Card, ErrorMessage, IconButton, Line, Message, Money, styles, Txt } from '../components/ui';
import { useShopActions } from '../hooks/useShopActions';
import { formatNumber } from '../lib/format';
import { useCartStore } from '../store/useCartStore';
import { useDeliveryStore } from '../store/useDeliveryStore';
import { colors } from '../theme';

/** Bepul yetkazishgacha qancha qolganini silliq to'lib ko'rsatadi */
const FreeShippingBar = ({ progress }) => {
  const value = useValue(progress / 100);
  useEffect(() => {
    timing(value, progress / 100, { duration: 500, useNativeDriver: false }).start();
  }, [value, progress]);
  const width = value.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.border }}>
      <Animated.View style={{ width, height: 6, borderRadius: 3, backgroundColor: progress >= 100 ? colors.success : colors.brand }} />
    </View>
  );
};

const Cart = ({ navigation }) => {
  const { t } = useTranslation();
  const { items, isLoading, error, fetchCart, updateQuantity, removeFromCart } = useCartStore();
  const getShipping = useDeliveryStore((s) => s.getShipping);
  const { showCartError } = useShopActions();

  if (error && !items.length) return <ErrorMessage error={error} onRetry={fetchCart} />;
  if (isLoading && !items.length) return <ListSkeleton item={CartItemSkeleton} />;
  if (!items.length) {
    return <Message icon="shopping-cart" title={t('cart.emptyTitle')} text={t('cart.emptyDesc')} action={t('cart.startShopping')} onAction={() => navigation.navigate('Catalog')} />;
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = getShipping(subtotal);
  const som = t('common.som');
  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.cartItemId}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        refreshing={isLoading}
        onRefresh={fetchCart}
        renderItem={({ item, index }) => (
          <FadeIn index={index}><Card style={{ flexDirection: 'row' }}>
            <PressScale accessibilityRole="link" accessibilityLabel={item.name} onPress={() => navigation.navigate('Product', { id: item.id })}>
              <Photo uri={item.image} style={{ width: 84, height: 84, borderRadius: 14 }} />
            </PressScale>
            <View style={{ flex: 1, gap: 4 }}>
              <Txt bold numberOfLines={2}>{item.name}</Txt>
              <Txt muted size={11}>{[item.storeName, item.color, item.variant].filter((v) => v && v !== 'Standart').join(' · ')}</Txt>
              <Money value={item.price * item.quantity} style={{ color: colors.brand }} />
              {item.stock <= 0 && <Txt size={11} style={{ color: colors.danger }}>{t('product.outOfStock')}</Txt>}
              <View style={styles.row}>
                <IconButton icon="minus" label={t('seller.decrease')} onPress={() => updateQuantity(item.cartItemId, -1).catch(showCartError)} />
                <Bounce trigger={item.quantity}><Txt bold style={{ minWidth: 24, textAlign: 'center' }}>{item.quantity}</Txt></Bounce>
                <IconButton icon="plus" label={t('seller.increase')} disabled={item.quantity >= item.stock} onPress={() => updateQuantity(item.cartItemId, 1).catch(showCartError)} />
                <IconButton icon="trash-2" label={t('cart.remove')} color={colors.danger} onPress={() => removeFromCart(item.cartItemId).catch(showCartError)} style={{ marginLeft: 'auto' }} />
              </View>
            </View>
          </Card></FadeIn>
        )}
      />
      <View style={styles.bottomBar}>
        <Line label={t('cart.subtotal')} value={`${formatNumber(subtotal)} ${som}`} />
        <Line label={t('cart.delivery')} value={shipping.isFree ? t('cart.free') : shipping.isReady ? `${formatNumber(shipping.deliveryFee)} ${som}` : '…'} />
        {shipping.isReady && <FreeShippingBar progress={shipping.progress} />}
        {shipping.remainingForFree > 0 && <Txt size={11} muted>{t('cart.freeShippingRemaining')} {formatNumber(shipping.remainingForFree)} {som}</Txt>}
        <Line bold label={t('cart.total')} value={`${formatNumber(subtotal + shipping.deliveryFee)} ${som}`} color={colors.brand} />
        <Button title={t('cart.checkoutBtn')} icon="arrow-right" onPress={() => navigation.navigate('Checkout')} />
      </View>
    </View>
  );
};

const CartScreen = (props) => <RequireLogin><Cart {...props} /></RequireLogin>;
export default CartScreen;
