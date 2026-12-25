import { useState } from 'react';
import { RefreshControl, View } from 'react-native';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import Feather from '@expo/vector-icons/Feather';
import { Bounce, FadeIn } from '../components/motion';
import { OrderProgress } from '../components/OrderProgress';
import Pager from '../components/Pager';
import Photo from '../components/Photo';
import RequireLogin from '../components/RequireLogin';
import { CartItemSkeleton, ListSkeleton, OrderCardSkeleton, SellerSkeleton } from '../components/skeletons';
import { Button, Card, Chips, ErrorMessage, Field, IconButton, Line, Message, Money, Screen, SectionTitle, StatusBadge, styles, Txt } from '../components/ui';
import { useDebounced } from '../hooks/useDebounced';
import { useRun } from '../hooks/useRun';
import { confirm } from '../lib/confirm';
import { formatDateTime, formatNumber } from '../lib/format';
import { sellerService } from '../services/sellerService';
import { useAuthStore } from '../store/useAuthStore';
import { colors } from '../theme';

const Apply = ({ seller }) => {
  const { t } = useTranslation();
  const { run, isSaving } = useRun();
  const [shopName, setShopName] = useState(seller?.shopName ?? '');
  const [description, setDescription] = useState(seller?.description ?? '');
  return (
    <Screen>
      <Card>
        {seller && <Txt bold style={{ color: colors.danger }}>{t('seller.rejectedTitle')}{seller.note ? `. ${t('seller.reason')}: ${seller.note}` : ''}</Txt>}
        <Txt bold size={18}>{t('seller.applyTitle')}</Txt>
        <Txt muted>{t('seller.applyDesc')}</Txt>
        <Field label={`${t('seller.shopName')} *`} maxLength={100} value={shopName} onChangeText={setShopName} />
        <Field label={t('seller.shopDesc')} multiline maxLength={1000} value={description} onChangeText={setDescription} />
        <Button title={t('seller.apply')} loading={isSaving} disabled={shopName.trim().length < 2} onPress={() => run(() => sellerService.apply({ shopName, description }), t('seller.applied'))} />
      </Card>
    </Screen>
  );
};

const TILE_ICONS = { products: 'package', orders: 'shopping-bag', sold: 'trending-up', revenue: 'bar-chart-2', commission: 'percent', payout: 'dollar-sign' };

const Overview = () => {
  const { t } = useTranslation();
  const { data, error, refetch } = useQuery({ queryKey: ['seller', 'dashboard'], queryFn: sellerService.getDashboard });
  if (error) return <ErrorMessage error={error} onRetry={refetch} />;
  if (!data) return <SellerSkeleton />;
  const money = (value) => `${formatNumber(value)} ${t('common.som')}`;
  const tiles = { products: data.products, orders: data.orders, sold: data.sold, revenue: money(data.revenue), commission: money(data.commission), payout: money(data.payout) };
  return (
    <>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {Object.entries(tiles).map(([key, value], i) => (
          <FadeIn key={key} index={i} style={{ width: '47%', flexGrow: 1 }}><Card style={{ gap: 6 }}>
            <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name={TILE_ICONS[key]} size={16} color={colors.brand} />
            </View>
            <Txt muted size={12}>{t(`seller.${key}`)}</Txt>
            <Txt bold size={16}>{value}</Txt>
          </Card></FadeIn>
        ))}
      </View>
      <Txt muted size={11}>{t('seller.salesNote')}</Txt>
      <Card>
        <SectionTitle icon="alert-triangle" title={t('seller.lowStock')} />
        {data.lowStock.length === 0 && <Txt muted>{t('seller.lowStockEmpty')}</Txt>}
        {data.lowStock.map((p) => <Line key={p.id} label={p.name.slice(0, 34)} value={`${p.stock} ${t('common.pieces')}`} color={colors.danger} />)}
      </Card>
    </>
  );
};

const Products = ({ navigation }) => {
  const { t } = useTranslation();
  const { run, isSaving } = useRun();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const query = useDebounced(search, 300);
  const { data, error, refetch } = useQuery({
    queryKey: ['seller', 'products', page, query],
    queryFn: () => sellerService.getProducts({ page, limit: 20, search: query || undefined }),
    placeholderData: keepPreviousData,
  });
  if (error) return <ErrorMessage error={error} onRetry={refetch} />;
  const remove = async (p) =>
    (await confirm(t('seller.deleteConfirm', { name: p.name }))) && run(() => sellerService.deleteProduct(p.id), t('seller.deleted'), 'info');

  return (
    <>
      <Button icon="plus" title={t('seller.add')} onPress={() => navigation.navigate('SellerProduct')} />
      <Field accessibilityLabel={t('common.search')} placeholder={t('common.search')} value={search} onChangeText={(v) => { setSearch(v); setPage(1); }} />
      {!data && <ListSkeleton item={CartItemSkeleton} />}
      {data?.items.length === 0 && <Message icon="package" title={t(query ? 'catalog.noResults' : 'seller.noProducts')} />}
      {data?.items.map((p) => (
        <Card key={p.id} style={{ flexDirection: 'row' }}>
          <Photo uri={p.images[0]} style={{ width: 64, height: 64, borderRadius: 12 }} />
          <View style={{ flex: 1, gap: 4 }}>
            <Txt bold numberOfLines={2}>{p.name}</Txt>
            <Txt muted size={11}>{p.sku} · {p.warehouseName}</Txt>
            {!p.isActive && <Txt bold size={11} style={{ color: colors.danger }}>{t('seller.hidden')}</Txt>}
            <Money value={p.price} style={{ color: colors.brand }} />
            <View style={styles.row}>
              <IconButton icon="minus" label={t('seller.decrease')} disabled={isSaving || p.stock === 0} onPress={() => run(() => sellerService.updateStock(p.id, { delta: -1 }))} />
              <Bounce trigger={p.stock}><Txt bold style={{ minWidth: 28, textAlign: 'center', color: p.stock > 5 ? colors.text : colors.danger }}>{p.stock}</Txt></Bounce>
              <IconButton icon="plus" label={t('seller.increase')} disabled={isSaving} onPress={() => run(() => sellerService.updateStock(p.id, { delta: 1 }))} />
              <IconButton icon="edit-2" label={t('common.edit')} onPress={() => navigation.navigate('SellerProduct', { product: p })} style={{ marginLeft: 'auto' }} />
              <IconButton icon="trash-2" label={t('common.delete')} color={colors.danger} disabled={isSaving} onPress={() => remove(p)} />
            </View>
          </View>
        </Card>
      ))}
      {data && <Pager page={page} totalPages={data.totalPages} onChange={setPage} />}
    </>
  );
};

const Orders = () => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const { data, error, refetch } = useQuery({
    queryKey: ['seller', 'orders', page],
    queryFn: () => sellerService.getOrders({ page, limit: 10 }),
    placeholderData: keepPreviousData,
  });
  if (error) return <ErrorMessage error={error} onRetry={refetch} />;
  if (!data) return <ListSkeleton item={OrderCardSkeleton} />;
  return (
    <>
      <Txt muted size={12}>{t('seller.ordersNote')}</Txt>
      {data.items.length === 0 && <Message title={t('seller.noOrders')} />}
      {data.items.map((order) => (
        <Card key={order.orderNumber}>
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            <View style={{ flex: 1 }}><Txt bold size={15}>{order.orderNumber}</Txt><Txt muted size={11}>{formatDateTime(order.createdAt)} · {order.region}</Txt></View>
            <StatusBadge status={order.status} />
          </View>
          <OrderProgress status={order.status} />
          {order.items.map((i) => <Line key={i.id} label={`${i.quantity} × ${i.name.slice(0, 28)}`} value={formatNumber(i.price * i.quantity)} />)}
          <Line bold label={t('seller.payout')} value={`${formatNumber(order.payout)} ${t('common.som')}`} color={colors.success} />
        </Card>
      ))}
      <Pager page={page} totalPages={data.totalPages} onChange={setPage} />
    </>
  );
};

const TABS = { overview: Overview, products: Products, orders: Orders };

const Cabinet = ({ navigation, seller, refresh }) => {
  const { t } = useTranslation();
  const [tab, setTab] = useState('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const Panel = TABS[tab];
  const onRefresh = async () => {
    setIsRefreshing(true);
    await refresh();
    setIsRefreshing(false);
  };
  return (
    <Screen refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor={colors.brand} />}>
      <Txt bold size={20}>{seller.shopName}</Txt>
      <Chips value={tab} onChange={setTab} options={Object.keys(TABS).map((id) => ({ id, label: t(`seller.${id}`) }))} />
      <Panel navigation={navigation} />
    </Screen>
  );
};

const Seller = ({ navigation }) => {
  const { t } = useTranslation();
  const role = useAuthStore((s) => s.user.role);
  const isStaff = role === 'manager' || role === 'boss';
  const { data: seller, error, refetch, isPending } = useQuery({ queryKey: ['seller', 'me'], queryFn: sellerService.getProfile, enabled: !isStaff });
  const { run } = useRun();

  if (isStaff) return <Message icon="shopping-bag" title={t('seller.title')} text={t('seller.staffNotice')} />;
  if (error) return <ErrorMessage error={error} onRetry={refetch} />;
  if (isPending) return <Screen><SellerSkeleton /></Screen>;
  if (!seller || seller.status === 'rejected') return <Apply seller={seller} />;
  if (seller.status === 'pending') return <Message icon="clock" title={t('seller.pendingTitle')} text={`«${seller.shopName}». ${t('seller.pendingDesc')}`} />;
  if (seller.status === 'blocked') return <Message icon="slash" title={t('seller.blockedTitle')} text={[seller.note && `${t('seller.reason')}: ${seller.note}`, t('seller.blockedDesc')].filter(Boolean).join('\n')} />;
  return <Cabinet navigation={navigation} seller={seller} refresh={() => run(async () => {})} />;
};

const SellerScreen = (props) => <RequireLogin><Seller {...props} /></RequireLogin>;
export default SellerScreen;
