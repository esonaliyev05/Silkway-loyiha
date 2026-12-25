import { useState } from 'react';
import { Linking, RefreshControl, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { FadeIn, PopIn, PressScale } from '../components/motion';
import { OrderProgress, PulseRing } from '../components/OrderProgress';
import { TrackingSkeleton } from '../components/skeletons';
import { Button, Card, Field, Line, Message, Screen, SectionTitle, StatusBadge, styles, Txt } from '../components/ui';
import { useTrackOrder } from '../hooks/useRealtime';
import { formatDateTime, formatNumber } from '../lib/format';
import { orderService } from '../services/orderService';
import { CANCELLED, ORDER_STAGES } from '../store/useOrderStore';
import { colors } from '../theme';

const ICONS = ['file-text', 'check', 'package', 'truck', 'home'];

const Timeline = ({ order }) => {
  const { t } = useTranslation();
  const current = ORDER_STAGES.indexOf(order.status);
  // Holat orqaga qaytarilgan bo'lishi mumkin: eng oxirgi vaqt ko'rsatiladi
  const reached = Object.fromEntries((order.history ?? []).map((h) => [h.status, h]));
  return ORDER_STAGES.map((stage, i) => {
    const done = i <= current;
    return (
      <View key={stage} style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ alignItems: 'center' }}>
          <View style={{ width: 30, height: 30, alignItems: 'center', justifyContent: 'center' }}>
            {i === current && i < ORDER_STAGES.length - 1 && <PulseRing />}
            <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? colors.brand : colors.border }}>
              {done ? <PopIn><Feather name={ICONS[i]} size={14} color="#FFFFFF" /></PopIn> : <Feather name={ICONS[i]} size={13} color={colors.faint} />}
            </View>
          </View>
          {i < ORDER_STAGES.length - 1 && <View style={{ width: 2, flex: 1, minHeight: 26, backgroundColor: i < current ? colors.brand : colors.border }} />}
        </View>
        <View style={{ flex: 1, paddingBottom: 14, gap: 2 }}>
          <Txt bold style={{ color: done ? colors.text : colors.faint }}>{t(`orderStatus.${stage}`)}</Txt>
          <Txt muted size={12}>{t(`orderStatusDesc.${stage}`)}</Txt>
          {done && reached[stage] && <Txt size={11} style={{ color: colors.brandDark }}>{formatDateTime(reached[stage].createdAt)}</Txt>}
          {done && reached[stage]?.note ? <Txt size={12}>{reached[stage].note}</Txt> : null}
        </View>
      </View>
    );
  });
};

const TrackingScreen = ({ route }) => {
  const { t } = useTranslation();
  const [input, setInput] = useState(route.params?.code ?? '');
  const [code, setCode] = useState(route.params?.code ?? '');
  const { data: order, error, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['track', code],
    queryFn: () => orderService.track(code),
    enabled: !!code,
  });
  useTrackOrder(order?.orderNumber);
  const search = () => setCode(input.trim());

  return (
    <Screen refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => code && refetch()} tintColor={colors.brand} />}>
      <Card>
        <Txt muted>{t('tracking.desc')}</Txt>
        <Field accessibilityLabel={t('tracking.inputPlaceholder')} placeholder={t('tracking.inputPlaceholder')} autoCapitalize="characters" autoCorrect={false} returnKeyType="search" value={input} onChangeText={setInput} onSubmitEditing={search} />
        <Button title={t('tracking.trackBtn')} icon="search" disabled={!input.trim()} onPress={search} />
      </Card>
      {isLoading && <TrackingSkeleton />}
      {error && <Message icon="search" title={t('tracking.notFound')} text={error.code === 'NOT_FOUND' ? t('tracking.notFoundDesc') : error.message} action={t('common.retry')} onAction={refetch} />}
      {order && (
        <FadeIn style={{ gap: 14 }}>
          <Card>
            <View style={[styles.row, { justifyContent: 'space-between' }]}>
              <Txt bold size={17}>{order.orderNumber}</Txt>
              <StatusBadge status={order.status} />
            </View>
            <OrderProgress truck status={order.status} />
            {order.trackingCode ? <Line label={t('tracking.inputPlaceholder').split(' (')[0]} value={order.trackingCode} /> : null}
            <Line label={t('checkout.recipient')} value={order.recipient} />
            {order.address ? <Txt muted>{order.address}</Txt> : null}
            {order.courier && (
              <PressScale accessibilityRole="link" onPress={() => Linking.openURL(`tel:${order.courier.phone.replace(/\s/g, '')}`)} style={styles.row}>
                <Feather name="phone" size={14} color={colors.brand} />
                <Txt bold>{t('tracking.courier')}: {order.courier.name}, {order.courier.phone}</Txt>
              </PressScale>
            )}
          </Card>
          <Card>
            <SectionTitle icon="map" title={t('tracking.stages')} />
            {order.status === CANCELLED ? <Txt style={{ color: colors.danger }}>{t('tracking.cancelled')}</Txt> : <Timeline order={order} />}
          </Card>
          {order.total !== undefined && (
            <Card>
              {order.items.map((item, i) => <Line key={i} label={`${item.quantity} × ${item.name.slice(0, 28)}`} value={formatNumber(item.price * item.quantity)} />)}
              <Line bold label={t('cart.total')} value={`${formatNumber(order.total)} ${t('common.som')}`} />
              <Line label={t(order.paymentPlan === 'full' ? 'checkout.planFull' : 'checkout.planHalf')} value={`${formatNumber(order.advancePayment)} ${t('common.som')}`} />
              <Line label={t('checkout.remainingBalance')} value={`${formatNumber(order.remainingBalance)} ${t('common.som')}`} />
            </Card>
          )}
        </FadeIn>
      )}
    </Screen>
  );
};

export default TrackingScreen;
