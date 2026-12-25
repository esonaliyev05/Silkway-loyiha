import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useShopActions } from '../hooks/useShopActions';
import { formatNumber } from '../lib/format';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { colors } from '../theme';
import { Bounce, FadeIn, PressScale } from './motion';
import Photo from './Photo';
import { Badge, Button, IconButton, Money, styles, Txt } from './ui';

/** Qo'shilganda tugma qisqa vaqtga yashil belgiga aylanadi */
export const useAddFeedback = () => {
  const [state, setState] = useState('idle');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const run = async (action) => {
    clearTimeout(timer.current);
    setState('loading');
    const added = await action();
    setState(added ? 'done' : 'idle');
    if (added) timer.current = setTimeout(() => setState('idle'), 1300);
    return added;
  };
  return { loading: state === 'loading', done: state === 'done', run };
};

export const FavoriteButton = ({ product, style }) => {
  const { t } = useTranslation();
  const { toggleWishlist } = useShopActions();
  const isFavorite = useFavoritesStore((s) => s.items.some((p) => p.id === product.id));
  return (
    <Bounce trigger={isFavorite} style={[{ position: 'absolute' }, style]}>
      <IconButton
        icon="heart"
        label={t('product.addToWishlist')}
        color={isFavorite ? '#FFFFFF' : colors.muted}
        onPress={() => toggleWishlist(product)}
        style={{ backgroundColor: isFavorite ? colors.danger : '#FFFFFFF0', boxShadow: '0px 2px 8px rgba(10, 22, 40, 0.12)' }}
      />
    </Bounce>
  );
};

const ProductCard = ({ product, index = 0, style }) => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { addProduct } = useShopActions();
  const { run, loading, done } = useAddFeedback();
  const isOut = product.stock <= 0;

  return (
    <FadeIn index={index} style={style}>
      <View style={[styles.card, { padding: 0, gap: 0, overflow: 'hidden', flex: 1 }]}>
        <PressScale scaleTo={0.97} accessibilityRole="link" accessibilityLabel={product.name} onPress={() => navigation.navigate('Product', { id: product.id })} style={{ flex: 1 }}>
          <Photo uri={product.images[0]} style={{ width: '100%', aspectRatio: 1, opacity: isOut ? 0.5 : 1 }} />
          <View style={{ padding: 11, gap: 5, flex: 1 }}>
            <Txt size={10} bold numberOfLines={1} style={{ color: colors.brand }}>{product.storeName}</Txt>
            <Txt bold size={13} numberOfLines={2} style={{ height: 36, lineHeight: 18 }}>{product.name}</Txt>
            <View style={[styles.row, { justifyContent: 'space-between' }]}>
              {product.reviewsCount > 0 ? (
                <Txt size={11}><Txt size={11} style={{ color: colors.star }}>★</Txt> {product.rating} ({product.reviewsCount})</Txt>
              ) : (
                <Txt size={11} style={{ color: colors.faint }}>{product.deliveryDays}</Txt>
              )}
              <Badge color={isOut ? colors.danger : colors.success}>{isOut ? t('product.outOfStock') : `${product.stock} ${t('common.pieces')}`}</Badge>
            </View>
            <Money value={product.price} size={16} />
            <Txt size={11} style={{ color: colors.faint, textDecorationLine: 'line-through', height: 15 }}>{product.oldPrice ? formatNumber(product.oldPrice) : ''}</Txt>
          </View>
        </PressScale>
        <View style={{ paddingHorizontal: 11, paddingBottom: 11 }}>
          <Button
            title={t(isOut ? 'product.outOfStock' : 'home.addToCart')}
            icon="shopping-cart"
            disabled={isOut}
            loading={loading}
            done={done}
            onPress={() => run(() => addProduct(product))}
            style={{ minHeight: 42, paddingHorizontal: 8, boxShadow: 'none' }}
          />
        </View>
        {product.discount ? (
          <View style={{ position: 'absolute', top: 9, left: 9, backgroundColor: colors.danger, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, pointerEvents: 'none' }}>
            <Txt bold size={11} style={{ color: '#FFFFFF' }}>{product.discount}</Txt>
          </View>
        ) : null}
        <FavoriteButton product={product} style={{ top: 7, right: 7 }} />
      </View>
    </FadeIn>
  );
};

/** Ikki ustunli ro'yxat uchun: <FlatList {...gridProps} /> */
export const gridProps = {
  numColumns: 2,
  keyExtractor: (item) => String(item.id),
  columnWrapperStyle: { gap: 12 },
  contentContainerStyle: { padding: 16, gap: 12, flexGrow: 1 },
  renderItem: ({ item, index }) => <ProductCard product={item} index={index % 12} style={{ flex: 1, maxWidth: '50%' }} />,
};

export default ProductCard;
