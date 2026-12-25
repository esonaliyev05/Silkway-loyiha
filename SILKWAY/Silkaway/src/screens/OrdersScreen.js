import { useState } from 'react';
import { FlatList, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FadeIn, PressScale } from '../components/motion';
import { OrderProgress } from '../components/OrderProgress';
import Photo from '../components/Photo';
import RequireLogin from '../components/RequireLogin';
import { ListSkeleton, OrderCardSkeleton } from '../components/skeletons';
import { Card, Chips, ErrorMessage, IconButton, Line, Message, StatusBadge, styles, Txt } from '../components/ui';
import { formatNumber } from '../lib/format';
import { CANCELLED, DELIVERED, useOrderStore } from '../store/useOrderStore';
import { colors } from '../theme';

const isActive = (o) => o.status !== DELIVERED && o.status !== CANCELLED;
const FILTERS = { all: () => true, active: isActive, delivered: (o) => o.status === DELIVERED };

const Orders = ({ navigation }) => {
  const { t } = useTranslation();
  const [filter, setFilter] = useState('all');
  const { orders, isLoading, error, fetchOrders } = useOrderStore();

  if (error && !orders.length) return <ErrorMessage error={error} onRetry={fetchOrders} />;
  if (isLoading && !orders.length) return <ListSkeleton item={OrderCardSkeleton} />;
  return (
    <FlatList
      data={orders.filter(FILTERS[filter])}
      keyExtractor={(o) => o.orderNumber}
      contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }}
      refreshing={isLoading}
      onRefresh={fetchOrders}
      ListHeaderComponent={
        <View style={[styles.row, { justifyContent: 'space-between' }]}>
          <Chips value={filter} onChange={setFilter} options={Object.keys(FILTERS).map((id) => ({ id, label: t(`orders.${id}`) }))} />
          <IconButton icon="search" label={t('nav.trackPackage')} onPress={() => navigation.navigate('Tracking')} />
        </View>
      }
      ListEmptyComponent={<Message icon="package" title={t('orders.empty')} action={t('cart.startShopping')} onAction={() => navigation.navigate('Catalog')} />}
      renderItem={({ item: order, index }) => (
        <FadeIn index={index}><PressScale scaleTo={0.98} accessibilityRole="link" accessibilityLabel={order.orderNumber} onPress={() => navigation.navigate('Tracking', { code: order.orderNumber })}>
          <Card>
            <View style={[styles.row, { justifyContent: 'space-between' }]}>
              <View><Txt bold size={15}>{order.orderNumber}</Txt><Txt muted size={11}>{order.date}</Txt></View>
              <StatusBadge status={order.status} />
            </View>
            <OrderProgress status={order.status} />
            <View style={styles.row}>
              {order.items.slice(0, 4).map((item, i) => <Photo key={i} uri={item.image ?? item.img} style={{ width: 48, height: 48, borderRadius: 12 }} />)}
              <Txt numberOfLines={2} muted size={12} style={{ flex: 1 }}>{order.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</Txt>
            </View>
            <Line bold label={t('cart.total')} value={`${formatNumber(order.total)} ${t('common.som')}`} color={colors.brand} />
          </Card>
        </PressScale></FadeIn>
      )}
    />
  );
};

const OrdersScreen = (props) => <RequireLogin><Orders {...props} /></RequireLogin>;
export default OrdersScreen;
