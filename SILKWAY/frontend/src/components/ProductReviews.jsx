import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { FiCheckCircle, FiStar } from 'react-icons/fi';
import { useRun } from '../hooks/useRun';
import { formatDate } from '../lib/format';
import { input, primaryButton } from '../lib/ui';
import { productService } from '../services/productService';
import { useAuthStore } from '../store/useAuthStore';
import { useToastStore } from '../store/useToastStore';
import ErrorState from './ErrorState';
import Pager from './Pager';

const SCORES = [1, 2, 3, 4, 5];

const Stars = ({ value }) => (
  <span className="flex text-amber-500">
    {SCORES.map((n) => <FiStar key={n} className={n <= Math.round(value) ? 'fill-current' : 'text-slate-300'} />)}
  </span>
);

const ReviewForm = ({ productId, mine }) => {
  const { t } = useTranslation();
  const { run, isSaving } = useRun();
  const addToast = useToastStore((s) => s.addToast);
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const [text, setText] = useState(mine?.text ?? '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rating) return addToast(t('reviews.chooseRating'), 'error');
    return run(() => productService.saveReview(productId, { rating, text }), t('reviews.saved'));
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-3">
      <h4 className="font-bold text-slate-900">{t(mine ? 'reviews.editTitle' : 'reviews.writeTitle')}</h4>
      <div role="radiogroup" aria-label={t('reviews.rate')} className="flex gap-1 text-2xl">
        {SCORES.map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={t('reviews.star', { count: n })}
            onClick={() => setRating(n)}
            className={n <= rating ? 'text-amber-500' : 'text-slate-300 hover:text-amber-300'}
          >
            <FiStar className={n <= rating ? 'fill-current' : ''} />
          </button>
        ))}
      </div>
      <textarea
        rows="3"
        maxLength={2000}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t('reviews.placeholder')}
        className={`${input} bg-white`}
      />
      <button type="submit" disabled={isSaving} className={primaryButton}>{t('reviews.submit')}</button>
    </form>
  );
};

/** Sharhlarni hamma ko'radi, yozish huquqini server beradi (faqat mahsulotni qabul qilgan xaridor) */
const ProductReviews = ({ productId }) => {
  const { t } = useTranslation();
  const userId = useAuthStore((s) => s.user?.id);
  const [page, setPage] = useState(1);
  const { data, error, refetch } = useQuery({
    queryKey: ['reviews', productId, page, userId],
    queryFn: () => productService.getReviews(productId, page),
    placeholderData: (previous) => previous,
  });

  if (error) return <ErrorState message={error.message} onRetry={refetch} />;
  if (!data) return <div className="h-32 bg-slate-100 rounded-2xl animate-pulse" />;

  return (
    <div className="space-y-5 text-xs">
      {data.total > 0 && (
        <div className="flex flex-col sm:flex-row gap-5 sm:items-center">
          <div className="space-y-1 shrink-0">
            <p className="text-4xl font-black text-slate-900">{data.rating}</p>
            <Stars value={data.rating} />
            <p className="text-slate-500">{t('reviews.count', { count: data.total })}</p>
          </div>
          <div className="flex-1 max-w-sm space-y-1.5">
            {[...SCORES].reverse().map((n) => (
              <div key={n} className="flex items-center gap-2 text-slate-500">
                <span className="w-3 font-bold">{n}</span>
                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500" style={{ width: `${(data.breakdown[n] / data.total) * 100}%` }} />
                </div>
                <span className="w-6 text-right">{data.breakdown[n]}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.canReview ? (
        <ReviewForm key={data.mine?.id ?? 'new'} productId={productId} mine={data.mine} />
      ) : (
        <p className="p-4 bg-slate-50 rounded-2xl text-slate-500">{t('reviews.onlyBuyers')}</p>
      )}

      {data.total === 0 && <p className="text-slate-500">{t('product.noReviews')}</p>}
      <ul className="divide-y divide-slate-100">
        {data.items.map((review) => (
          <li key={review.id} className="py-4 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <strong className="text-slate-900">{review.author}</strong>
              <Stars value={review.rating} />
              <span className="flex items-center gap-1 text-emerald-600 font-semibold"><FiCheckCircle /> {t('reviews.verified')}</span>
              <span className="text-slate-400">{formatDate(review.createdAt)}</span>
            </div>
            {review.text && <p className="text-slate-600 leading-relaxed whitespace-pre-line break-words">{review.text}</p>}
          </li>
        ))}
      </ul>
      <Pager page={page} totalPages={data.totalPages} onChange={setPage} />
    </div>
  );
};

export default ProductReviews;
