import { plainButton } from '../lib/ui';

const Pager = ({ page, totalPages, onChange }) =>
  totalPages > 1 && (
    <div className="flex items-center justify-between text-xs">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className={plainButton}>‹ Oldingi</button>
      <span className="text-slate-500">{page} / {totalPages}</span>
      <button type="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)} className={plainButton}>Keyingi ›</button>
    </div>
  );

export default Pager;
