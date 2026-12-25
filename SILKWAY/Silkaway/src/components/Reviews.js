import { useState } from 'react';
import { View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useRun } from '../hooks/useRun';
import { formatDate } from '../lib/format';
import { productService } from '../services/productService';
import { useAuthStore } from '../store/useAuthStore';
import { useToastStore } from '../store/useToastStore';
import { colors } from '../theme';
import Pager from './Pager';
import { Bone } from './skeletons';
import { Button, Card, ErrorMessage, Field, SectionTitle, Stars, styles, Txt } from './ui';

const ReviewForm = ({ productId, mine }) => {
  const { t } = useTranslation();
  const { run, isSaving } = useRun();
  const addToast = useToastStore((s) => s.addToast);
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const [text, setText] = useState(mine?.text ?? '');
  const submit = () =>
    rating
      ? run(() => productService.saveReview(productId, { rating, text }), t('reviews.saved'))
      : addToast(t('reviews.chooseRating'), 'error');
  return (
    <View style={{ gap: 10, padding: 12, borderRadius: 14, backgroundColor: colors.soft }}>
      <Txt bold>{t(mine ? 'reviews.editTitle' : 'reviews.writeTitle')}</Txt>
      <Stars value={rating} size={30} onChange={setRating} />
      <Field multiline maxLength={2000} accessibilityLabel={t('reviews.placeholder')} placeholder={t('reviews.placeholder')} value={text} onChangeText={setText} />
      <Button title={t('reviews.submit')} loading={isSaving} onPress={submit} />
    </View>
  );
};

/** Sharhlarni hamma ko'radi, yozish huquqini server beradi (faqat mahsulotni qabul qilgan xaridor) */
const Reviews = ({ productId }) => {
  const { t } = useTranslation();
  const userId = useAuthStore((s) => s.user?.id);
  const [page, setPage] = useState(1);
  const { data, error, refetch } = useQuery({
    queryKey: ['reviews', productId, page, userId],
    queryFn: () => productService.getReviews(productId, page),
    placeholderData: (previous) => previous,
  });
  if (error) return <ErrorMessage error={error} onRetry={refetch} />;
  if (!data) return <Card><Bone width="40%" height={16} /><Bone height={44} round={12} /><Bone width="70%" /></Card>;
  return (
    <Card>
      <SectionTitle icon="star" title={`${t('product.reviews')} (${data.total})`} />
      {data.canReview ? <ReviewForm key={data.mine?.id ?? 'new'} productId={productId} mine={data.mine} /> : <Txt muted size={12}>{t('reviews.onlyBuyers')}</Txt>}
      {data.items.map((review) => (
        <View key={review.id} style={{ gap: 4, borderTopWidth: 1, borderColor: colors.soft, paddingTop: 10 }}>
          <View style={[styles.row, { flexWrap: 'wrap' }]}>
            <Txt bold>{review.author}</Txt>
            <Stars value={review.rating} />
            <Txt size={11} style={{ color: colors.faint }}>{formatDate(review.createdAt)}</Txt>
          </View>
          <Txt size={11} style={{ color: colors.success }}>✓ {t('reviews.verified')}</Txt>
          {review.text ? <Txt>{review.text}</Txt> : null}
        </View>
      ))}
      <Pager page={page} totalPages={data.totalPages} onChange={setPage} />
    </Card>
  );
};

export default Reviews;
