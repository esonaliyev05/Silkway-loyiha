import { ORDER_STATUSES, statusLabel } from '../lib/ui';

const StatusBadge = ({ status }) => (
  <span className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${ORDER_STATUSES[status]?.color ?? 'bg-slate-100 text-slate-600'}`}>
    {statusLabel(status)}
  </span>
);

export default StatusBadge;
