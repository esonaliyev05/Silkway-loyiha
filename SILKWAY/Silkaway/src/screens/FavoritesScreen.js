import { FlatList, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { gridProps } from '../components/ProductCard';
import RequireLogin from '../components/RequireLogin';
import { ProductGridSkeleton } from '../components/skeletons';
import { ErrorMessage, Message } from '../components/ui';
import { useFavoritesStore } from '../store/useFavoritesStore';

const Favorites = ({ navigation }) => {
  const { t } = useTranslation();
  const { items, isLoading, error, fetchFavorites } = useFavoritesStore();
  if (error && !items.length) return <ErrorMessage error={error} onRetry={fetchFavorites} />;
  if (isLoading && !items.length) return <View style={{ padding: 16 }}><ProductGridSkeleton /></View>;
  return (
    <FlatList
      {...gridProps}
      data={items}
      refreshing={isLoading}
      onRefresh={fetchFavorites}
      ListEmptyComponent={<Message icon="heart" title={t('favorites.empty')} text={t('favorites.emptyDesc')} action={t('cart.startShopping')} onAction={() => navigation.popTo('Tabs', { screen: 'Catalog' })} />}
    />
  );
};

const FavoritesScreen = (props) => <RequireLogin><Favorites {...props} /></RequireLogin>;
export default FavoritesScreen;
