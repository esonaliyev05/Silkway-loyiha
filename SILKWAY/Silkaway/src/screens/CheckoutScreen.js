import { useState } from 'react';
import { View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { ActionOverlay } from '../components/Loader';
import { FadeIn, PopIn, PressScale } from '../components/motion';
import RequireLogin from '../components/RequireLogin';
import { Button, Card, Chips, Field, Line, Message, Screen, SectionTitle, styles, Txt } from '../components/ui';
import { formatNumber } from '../lib/format';
import { queryClient } from '../lib/queryClient';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { useDeliveryStore } from '../store/useDeliveryStore';
import { useOrderStore } from '../store/useOrderStore';
import { useToastStore } from '../store/useToastStore';
import { colors } from '../theme';

const Option = ({ title, text, selected, onPress }) => (
  <PressScale
    scaleTo={0.98}
    accessibilityRole="radio"
    accessibilityState={{ checked: selected }}
    onPress={onPress}
    style={{ padding: 14, borderRadius: 14, borderWidth: 2, borderColor: selected ? colors.brand : colors.border, backgroundColor: selected ? colors.brandSoft : colors.card, gap: 2 }}
  >
    <View style={[styles.row, { gap: 12 }]}>
      <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: selected ? colors.brand : colors.faint, alignItems: 'center', justifyContent: 'center' }}>
        {selected && <PopIn style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.brand }} />}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt bold>{title}</Txt>
        <Txt muted size={12}>{text}</Txt>
      </View>
    </View>
  </PressScale>
);

const Summary = ({ total, now, later }) => {
  const { t } = useTranslation();
  const money = (value) => `${formatNumber(value)} ${t('common.som')}`;
  return (
    <>
      <Line bold label={t('cart.total')} value={money(total)} />
      <Line bold label={t('checkout.advanceDueNow')} value={money(now)} color={colors.brand} />
      <Line label={t('checkout.remainingBalance')} value={money(later)} />
    </>
  );
};

const Checkout = ({ navigation }) => {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const defaultAddress = useAuthStore((s) => s.addresses.find((a) => a.isDefault) ?? s.addresses[0]);
  const { items, fetchCart } = useCartStore();
  const createOrder = useOrderStore((s) => s.createOrder);
  const { config, getShipping, fetchDelivery } = useDeliveryStore();
  const addToast = useToastStore((s) => s.addToast);
  const [isSending, setIsSending] = useState(false);
  const [created, setCreated] = useState(null);
  const [form, setForm] = useState({
    recipient: user.name,
    phone: user.phone,
    telegram: '',
    deliveryType: 'courier',
    region: 'Toshkent shahri',
    city: defaultAddress?.city ?? user.city ?? '',
    address: defaultAddress?.address ?? user.address ?? '',
    notes: '',
    paymentMethod: 'payme',
    paymentPlan: 'half',
  });

  if (created) {
    return (
      <Screen>
        <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
          <PopIn style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: '#D1FAE5', alignItems: 'center', justifyContent: 'center' }}><Feather name="check" size={44} color={colors.success} /></PopIn>
          <Txt bold size={18} style={{ textAlign: 'center' }}>{t('checkout.orderPlaced')}</Txt>
          <Txt bold style={{ color: colors.brand }}>{created.orderNumber}</Txt>
          <Txt muted style={{ textAlign: 'center' }}>{t('checkout.backendNotice')}</Txt>
        </Card>
        <FadeIn index={3}><Card><Summary total={created.total} now={created.advancePayment} later={created.remainingBalance} /></Card></FadeIn>
        <Button title={t('orders.trackOrder')} icon="map-pin" onPress={() => navigation.replace('Tracking', { code: created.orderNumber })} />
      </Screen>
    );
  }
  if (!items.length) {
    return <Message icon="shopping-cart" title={t('checkout.emptyCart')} text={t('checkout.emptyCartDesc')} action={t('cart.startShopping')} onAction={() => navigation.popTo('Tabs', { screen: 'Catalog' })} />;
  }

  const bind = (key) => ({ value: form[key], onChangeText: (value) => setForm((f) => ({ ...f, [key]: value })) });
  const pick = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = getShipping(subtotal, form.deliveryType, form.region);
  const total = subtotal + shipping.deliveryFee;
  const now = form.paymentPlan === 'full' ? total : Math.round(total * 0.5);

  const submit = async () => {
    if (![form.recipient, form.phone, form.address].every((v) => v.trim())) return addToast(t('auth.fillAll'), 'error');
    setIsSending(true);
    try {
      // Tarkib serverdagi savatdan olinadi, summalar ham serverda hisoblanadi
      const order = await createOrder({ ...form, expectedTotal: total });
      setCreated(order);
      queryClient.invalidateQueries();
    } catch (error) {
      const { name, available } = error.details || {};
      addToast(name ? `"${name}": ${error.message} (${available})` : error.message, 'error', 6000);
      if (error.code === 'PRICE_CHANGED') await fetchDelivery();
    } finally {
      await fetchCart();
      setIsSending(false);
    }
  };

  return (
    <Screen>
      <Card>
        <SectionTitle icon="user" title={t('checkout.recipient')} />
        <Field label={`${t('checkout.fullName')} *`} autoComplete="name" {...bind('recipient')} />
        <Field label={`${t('checkout.phone')} *`} keyboardType="phone-pad" autoComplete="tel" {...bind('phone')} />
        <Field label="Telegram" placeholder="@username" autoCapitalize="none" {...bind('telegram')} />
      </Card>
      <Card>
        <SectionTitle icon="map-pin" title={t('checkout.deliveryAddress')} />
        <Option title={t('checkout.courierDelivery')} text={t('checkout.courierDesc')} selected={form.deliveryType === 'courier'} onPress={() => pick('deliveryType')('courier')} />
        <Option title={t('checkout.pickupPoint')} text={t('checkout.pickupDesc')} selected={form.deliveryType === 'pickup'} onPress={() => pick('deliveryType')('pickup')} />
        <Chips label={t('checkout.city')} value={form.region} onChange={pick('region')} options={(config?.regions ?? [form.region]).map((r) => ({ id: r, label: r }))} />
        <Field label={t('checkout.district')} {...bind('city')} />
        <Field label={`${t('checkout.address')} *`} autoComplete="street-address" {...bind('address')} />
        <Field label={t('checkout.notes')} multiline maxLength={1000} {...bind('notes')} />
      </Card>
      <Card>
        <SectionTitle icon="credit-card" title={t('checkout.paymentPlan')} />
        <Option title={t('checkout.planHalf')} text={t('checkout.planHalfDesc')} selected={form.paymentPlan === 'half'} onPress={() => pick('paymentPlan')('half')} />
        <Option title={t('checkout.planFull')} text={t('checkout.planFullDesc')} selected={form.paymentPlan === 'full'} onPress={() => pick('paymentPlan')('full')} />
        <Chips
          wrap
          label={t('checkout.paymentMethod')}
          value={form.paymentMethod}
          onChange={pick('paymentMethod')}
          options={[{ id: 'payme', label: 'Payme' }, { id: 'click', label: 'Click Up' }, { id: 'uzum', label: 'Uzum Bank' }, { id: 'cash', label: t('checkout.cash') }]}
        />
        <Txt muted size={12}>{t('checkout.backendNotice')}</Txt>
      </Card>
      <Card>
        {items.map((item) => <Line key={item.cartItemId} label={`${item.quantity} × ${item.name.slice(0, 28)}`} value={formatNumber(item.price * item.quantity)} />)}
        <View style={{ height: 1, backgroundColor: colors.border }} />
        <Line label={t('cart.delivery')} value={shipping.isFree ? t('cart.free') : `${formatNumber(shipping.deliveryFee)} ${t('common.som')}`} />
        <Summary total={total} now={now} later={total - now} />
      </Card>
      <Button title={t('checkout.confirmBtn')} loading={isSending} disabled={!shipping.isReady} onPress={submit} />
      <ActionOverlay visible={isSending} label={t('mobile.sendingOrder')} />
    </Screen>
  );
};

const CheckoutScreen = (props) => <RequireLogin><Checkout {...props} /></RequireLogin>;
export default CheckoutScreen;
