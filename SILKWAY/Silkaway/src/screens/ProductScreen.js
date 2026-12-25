import { useState } from 'react';
import { Animated, useWindowDimensions, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { PressScale, useNativeDriver, useValue } from '../components/motion';
import Photo from '../components/Photo';
import { FavoriteButton, useAddFeedback } from '../components/ProductCard';
import Reviews from '../components/Reviews';
import { ProductDetailSkeleton } from '../components/skeletons';
import { Badge, Button, Card, Chips, ErrorMessage, IconButton, Line, Money, Screen, SectionTitle, Stars, styles, Txt } from '../components/ui';
import { useShopActions } from '../hooks/useShopActions';
import { formatNumber } from '../lib/format';
import { productService } from '../services/productService';
import { colors, radius } from '../theme';

const ProductScreen = ({ route, navigation }) => {
  const { id } = route.params;
  const { t } = useTranslation();
  const width = Math.min(useWindowDimensions().width, 700);
  const { addProduct } = useShopActions();
  const cartButton = useAddFeedback();
  const scrollX = useValue(0);
  const [color, setColor] = useState(null);
  const [variant, setVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const { data: product, error, refetch } = useQuery({ queryKey: ['product', id], queryFn: () => productService.getProductById(id) });

  if (error) return <ErrorMessage error={error} onRetry={refetch} />;
  if (!product) return <ProductDetailSkeleton />;

  const isOut = product.stock <= 0;
  // Qoldiq jonli kamaysa, tanlangan son ham unga moslashadi
  const count = Math.min(quantity, Math.max(1, product.stock));
  const selectedColor = color ?? product.colors[0]?.name ?? '';
  const selectedVariant = variant ?? product.variants[0] ?? '';
  const add = () => cartButton.run(() => addProduct(product, count, selectedColor, selectedVariant));
  const buyNow = async () => (await add()) && navigation.navigate('Checkout');

  return (
    <View style={{ flex: 1 }}>
      <Screen style={{ padding: 0 }}>
        <View>
          <Animated.FlatList
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver })}
            data={product.images.length ? product.images : [null]}
            keyExtractor={(uri, i) => `${i}`}
            renderItem={({ item }) => <Photo uri={item} style={{ width, height: width * 0.85 }} />}
          />
          <FavoriteButton product={product} style={{ right: 14, top: 14 }} />
          {product.images.length > 1 && (
            <View style={{ position: 'absolute', bottom: 38, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6, pointerEvents: 'none' }}>
              {product.images.map((uri, i) => {
                const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
                return (
                  <Animated.View
                    key={uri}
                    style={{
                      width: 18, height: 5, borderRadius: 3, backgroundColor: colors.brand,
                      opacity: scrollX.interpolate({ inputRange, outputRange: [0.35, 1, 0.35], extrapolate: 'clamp' }),
                      transform: [{ scaleX: scrollX.interpolate({ inputRange, outputRange: [0.5, 1, 0.5], extrapolate: 'clamp' }) }],
                    }}
                  />
                );
              })}
            </View>
          )}
        </View>
        <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 14, marginTop: -38, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, backgroundColor: colors.background }}>
          <Card>
            <Txt bold size={12} style={{ color: colors.brand }}>{product.storeName}</Txt>
            <Txt bold size={19} style={{ lineHeight: 25 }}>{product.name}</Txt>
            <View style={[styles.row, { flexWrap: 'wrap' }]}>
              <Badge color={isOut ? colors.danger : colors.success}>
                {isOut ? t('product.outOfStock') : `${t('product.inStock')} (${product.stock} ${t('common.pieces')})`}
              </Badge>
              {product.reviewsCount > 0 ? (
                <><Stars value={product.rating} /><Txt size={12} muted>{product.rating} ({product.reviewsCount})</Txt></>
              ) : (
                <Txt size={12} muted>{t('product.noReviews')}</Txt>
              )}
            </View>
            <View style={[styles.row, { alignItems: 'baseline' }]}>
              <Money value={product.price} size={24} style={{ color: colors.brand }} />
              {product.oldPrice ? <Txt style={{ color: colors.faint, textDecorationLine: 'line-through' }}>{formatNumber(product.oldPrice)}</Txt> : null}
            </View>
          </Card>

          {(product.colors.length > 0 || product.variants.length > 0) && (
            <Card>
              {product.colors.length > 0 && <Chips wrap label={t('product.color')} value={selectedColor} onChange={setColor} options={product.colors.map((c) => ({ id: c.name, label: c.name }))} />}
              {product.variants.length > 0 && <Chips wrap label={t('product.variant')} value={selectedVariant} onChange={setVariant} options={product.variants.map((v) => ({ id: v, label: v }))} />}
            </Card>
          )}

          <Card>
            <SectionTitle icon="truck" title={t('product.delivery')} />
            <Line label={t('product.seller')} value={product.storeName} />
            <Line label={t('catalog.warehouse')} value={product.warehouseName} />
            <Line label={t('product.delivery')} value={product.deliveryDays} />
            <Txt size={12} muted>{t('product.advanceGuaranteeTitle')}. {t('product.advanceGuaranteeDesc')}</Txt>
            {product.sellerId && (
              <PressScale accessibilityRole="button" onPress={() => navigation.popTo('Tabs', { screen: 'Catalog', params: { filters: { sellerId: product.sellerId } } })}>
                <Txt bold style={{ color: colors.brand }}>{t('product.storeProducts')} →</Txt>
              </PressScale>
            )}
          </Card>

          <Card>
            <SectionTitle icon="file-text" title={t('product.description')} />
            <Txt style={{ lineHeight: 20 }}>{product.description}</Txt>
            {Object.entries(product.specs ?? {}).map(([key, value]) => (
              <View key={key} style={{ flexDirection: 'row', gap: 12, borderTopWidth: 1, borderColor: colors.soft, paddingTop: 8 }}>
                <Txt muted style={{ flex: 1 }}>{key}</Txt>
                <Txt bold style={{ flex: 1 }}>{value}</Txt>
              </View>
            ))}
          </Card>
          <Reviews productId={product.id} />
        </View>
      </Screen>

      <View style={styles.bottomBar}>
        {!isOut && (
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            <View style={styles.row}>
              <IconButton icon="minus" label="-1" disabled={count <= 1} onPress={() => setQuantity(count - 1)} />
              <Txt bold size={16} style={{ minWidth: 28, textAlign: 'center' }}>{count}</Txt>
              <IconButton icon="plus" label="+1" disabled={count >= product.stock} onPress={() => setQuantity(count + 1)} />
            </View>
            <Money value={product.price * count} size={17} />
          </View>
        )}
        <View style={styles.row}>
          <Button variant="dark" title={t(isOut ? 'product.outOfStock' : 'product.addToCart')} disabled={isOut} loading={cartButton.loading} done={cartButton.done} onPress={add} style={{ flex: 1, paddingHorizontal: 8 }} />
          {!isOut && <Button title={t('product.buyNow')} disabled={cartButton.loading} onPress={buyNow} style={{ flex: 1, paddingHorizontal: 8 }} />}
        </View>
      </View>
    </View>
  );
};

export default ProductScreen;
