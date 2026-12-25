import { useEffect, useRef, useState } from 'react';
import { FlatList, TextInput, View } from 'react-native';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import Feather from '@expo/vector-icons/Feather';
import { Spinner } from '../components/Loader';
import { FadeIn } from '../components/motion';
import { gridProps } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/skeletons';
import { Button, Card, Chips, ErrorMessage, Field, IconButton, Message, styles, Txt } from '../components/ui';
import { useDebounced } from '../hooks/useDebounced';
import { productService } from '../services/productService';
import { deliveryService } from '../services/shopService';
import { colors } from '../theme';

const EMPTY = { category: '', warehouseId: '', sellerId: '', minPrice: '', maxPrice: '', inStockOnly: false, discountOnly: false, sortBy: 'popular' };

const CatalogScreen = ({ route }) => {
  const { t } = useTranslation();
  const searchRef = useRef(null);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(EMPTY);
  const [showFilters, setShowFilters] = useState(false);
  const query = useDebounced(search, 300);
  const prices = useDebounced(`${filters.minPrice}|${filters.maxPrice}`, 400).split('|');

  // Boshqa ekrandan tayyor filtr bilan kelinganda
  const incoming = route.params?.filters;
  const [applied, setApplied] = useState(null);
  if (incoming && incoming !== applied) {
    const { limit, ...rest } = incoming;
    setApplied(incoming);
    setFilters({ ...EMPTY, ...rest });
    setSearch('');
  }
  const focusSearch = route.params?.focusSearch;
  useEffect(() => {
    if (focusSearch) searchRef.current?.focus();
  }, [focusSearch]);

  const params = { ...filters, search: query, minPrice: prices[0], maxPrice: prices[1], limit: 12 };
  const { data, error, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['catalog', params],
    queryFn: ({ pageParam }) => productService.getProducts({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
  });
  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: productService.getCategories });
  const { data: warehouses = [] } = useQuery({ queryKey: ['warehouses'], queryFn: deliveryService.getWarehouses });

  const change = (patch) => setFilters({ ...filters, ...patch });
  const reset = () => {
    setFilters(EMPTY);
    setSearch('');
  };
  const digits = (value) => value.replace(/\D/g, '');
  const yesNo = (key, label) => ({ id: key, label });
  // Sahifalar orasida mahsulot surilib, ikki marta kelishi mumkin
  const products = [...new Map(data?.pages.flatMap((p) => p.items).map((p) => [p.id, p])).values()];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ padding: 16, paddingBottom: 0, gap: 12 }}>
        <View style={styles.row}>
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <TextInput
              ref={searchRef}
              value={search}
              onChangeText={setSearch}
              placeholder={t('nav.searchPlaceholder')}
              placeholderTextColor={colors.faint}
              accessibilityLabel={t('common.search')}
              returnKeyType="search"
              style={[styles.input, { paddingLeft: 42 }]}
            />
            <View style={{ position: 'absolute', left: 15, pointerEvents: 'none' }}><Feather name="search" size={17} color={colors.brand} /></View>
          </View>
          <IconButton
            icon="sliders"
            label={t('catalog.filters')}
            color={showFilters ? '#FFFFFF' : colors.text}
            onPress={() => setShowFilters(!showFilters)}
            style={{ width: 48, height: 48, backgroundColor: showFilters ? colors.brand : colors.card, borderWidth: 1, borderColor: showFilters ? colors.brand : colors.border }}
          />
        </View>
        <Chips
          value={filters.category}
          onChange={(category) => change({ category })}
          options={[{ id: '', label: t('home.all') }, ...categories.map((c) => ({ id: c.slug, label: c.name }))]}
        />
        {showFilters && (
          <FadeIn distance={-10}><Card>
            <Chips
              label={t('catalog.sort')}
              value={filters.sortBy}
              onChange={(sortBy) => change({ sortBy })}
              options={[
                { id: 'popular', label: t('catalog.sortByDefault') },
                { id: 'price_asc', label: t('catalog.sortByPriceAsc') },
                { id: 'price_desc', label: t('catalog.sortByPriceDesc') },
                { id: 'rating', label: t('catalog.sortByRating') },
                { id: 'new', label: t('catalog.sortByNew') },
              ]}
            />
            <Chips
              label={t('catalog.warehouse')}
              value={filters.warehouseId}
              onChange={(warehouseId) => change({ warehouseId })}
              options={[{ id: '', label: t('catalog.allWarehouses') }, ...warehouses.map((w) => ({ id: w.id, label: w.name }))]}
            />
            <View style={styles.row}>
              {[yesNo('inStockOnly', t('catalog.inStockOnly')), yesNo('discountOnly', t('home.discounts'))].map(({ id, label }) => (
                <Button
                  key={id}
                  title={label}
                  icon={filters[id] ? 'check-square' : 'square'}
                  variant={filters[id] ? 'dark' : 'plain'}
                  onPress={() => change({ [id]: !filters[id] })}
                  style={{ flex: 1, minHeight: 40, paddingHorizontal: 8 }}
                />
              ))}
            </View>
            <Txt bold size={12}>{t('catalog.priceRange')} ({t('common.som')})</Txt>
            <View style={styles.row}>
              <Field style={{ flex: 1 }} accessibilityLabel="min" placeholder="0" keyboardType="number-pad" value={filters.minPrice} onChangeText={(v) => change({ minPrice: digits(v) })} />
              <Txt muted>—</Txt>
              <Field style={{ flex: 1 }} accessibilityLabel="max" placeholder="10000000" keyboardType="number-pad" value={filters.maxPrice} onChangeText={(v) => change({ maxPrice: digits(v) })} />
            </View>
            <Button variant="plain" title={t('catalog.resetFilters')} onPress={reset} />
          </Card></FadeIn>
        )}
        {data && <Txt muted size={12}>{data.pages[0].total} {t('catalog.results')}</Txt>}
      </View>

      {error ? (
        <ErrorMessage error={error} onRetry={refetch} />
      ) : !data ? (
        <View style={{ padding: 16 }}><ProductGridSkeleton /></View>
      ) : (
        <FlatList
          {...gridProps}
          data={products}
          keyboardShouldPersistTaps="handled"
          refreshing={isRefetching && !isFetchingNextPage}
          onRefresh={refetch}
          onEndReachedThreshold={0.6}
          onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
          ListEmptyComponent={<Message icon="search" title={t('catalog.noResults')} text={t('catalog.noResultsDesc')} action={t('catalog.resetFilters')} onAction={reset} />}
          ListFooterComponent={isFetchingNextPage && <View style={{ alignItems: 'center', padding: 12 }}><Spinner size={28} /></View>}
        />
      )}
    </View>
  );
};

export default CatalogScreen;
