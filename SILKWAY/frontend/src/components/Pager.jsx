import { useTranslation } from 'react-i18next';
import { plainButton } from '../lib/ui';

const Pager = ({ page, totalPages, onChange }) => {
  const { t } = useTranslation();
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between text-xs">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className={plainButton}>‹ {t('common.previous')}</button>
      <span className="text-slate-500">{page} / {totalPages}</span>
      <button type="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)} className={plainButton}>{t('common.next')} ›</button>
    </div>
  );
};

export default Pager;
