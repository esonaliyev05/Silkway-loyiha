import { useQuery } from '@tanstack/react-query';
import { useRun } from '../hooks/useRun';
import { adminService } from '../services/adminService';
import QueryState from '../components/QueryState';
import { card, primaryButton, toggle } from '../lib/ui';

const ALERTS = {
  newOrders: 'Yangi buyurtma',
  statusChanges: 'Buyurtma holati o‘zgarishi',
  lowStock: 'Omborda kam qolgan tovar (5 va undan kam)',
};

const statusText = ({ enabled, error, username, chats }) => {
  if (!enabled) return 'O‘chiq. backend/.env ga TELEGRAM_BOT_TOKEN yozib, backendni qayta ishga tushiring.';
  if (error) return `Ishga tushmadi: ${error}`;
  if (!username) return 'Telegramga ulanmoqda...';
  if (!chats) return `@${username} ishlayapti, lekin TELEGRAM_ADMIN_CHAT_ID berilmagan. Botga /start yozib, chat ID ni oling.`;
  return `@${username} ishlayapti, ${chats} ta chatga yozadi.`;
};

const Telegram = () => {
  const { run, isSaving } = useRun();
  const query = useQuery({ queryKey: ['telegram'], queryFn: adminService.getTelegram, staleTime: 0 });
  return (
    <div className={`${card} space-y-5 max-w-2xl text-xs`}>
      <h2 className="text-base font-extrabold text-primary-900">Telegram bot</h2>
      <QueryState query={query}>
        {({ status, settings }) => (
          <>
            <p className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-slate-700">{statusText(status)}</p>
            <div className="space-y-2.5">
              {Object.entries(ALERTS).map(([key, label]) => (
                <div key={key} className="p-3.5 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3">
                  <span className="font-bold text-primary-900">{label}</span>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => run(() => adminService.updateTelegram({ [key]: !settings[key] }))}
                    className={toggle(settings[key])}
                  >
                    {settings[key] ? 'Yoqilgan' : 'O‘chirilgan'}
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              disabled={isSaving || !status.enabled}
              onClick={() => run(adminService.testTelegram, 'Sinov xabari yuborildi')}
              className={primaryButton}
            >
              Sinov xabari yuborish
            </button>
          </>
        )}
      </QueryState>
    </div>
  );
};

export default Telegram;
