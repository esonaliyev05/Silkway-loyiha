import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FiAlertTriangle } from 'react-icons/fi';
import QueryState from '../components/QueryState';
import CopyButton from '../components/CopyButton';
import StatusBadge from '../components/StatusBadge';
import TrendCharts from '../components/TrendCharts';
import { isBoss } from '../lib/roles';
import { card, money, stockColor, tile } from '../lib/ui';
import { adminService } from '../services/adminService';
import { useAuthStore } from '../store/useAuthStore';

const Kpi = ({ title, value, note, color = 'text-primary-900', to }) => {
  const content = (
    <>
      <p className="text-[11px] font-bold text-slate-400 uppercase">{title}</p>
      <p className={`text-lg sm:text-xl font-black ${color}`}>{value}</p>
      <p className="text-[11px] text-slate-500">{note}</p>
    </>
  );
  return to ? <Link to={to} className={`${tile} block hover:border-brand-300 transition`}>{content}</Link> : <div className={tile}>{content}</div>;
};

const Dashboard = () => {
  const boss = useAuthStore((s) => isBoss(s.user));
  const query = useQuery({ queryKey: ['dashboard'], queryFn: adminService.getDashboard, staleTime: 0 });
  return (
    <QueryState query={query}>
      {(d) => (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Kpi to="/orders" title="Bugungi buyurtmalar" value={d.todayOrders} note={`Bu oy ${d.monthOrders} • Jami ${d.totalOrders}`} color="text-brand-600" />
            <Kpi to="/orders" title="Tasdiqlanmagan" value={d.newOrders} note="Yangi buyurtmalar" color={d.newOrders ? 'text-amber-600' : undefined} />
            <Kpi to="/couriers" title="Jarayondagi buyurtmalar" value={d.activeShipments} note={`Faol kuryerlar: ${d.activeCouriers}`} color="text-blue-600" />
            <Kpi to="/warehouses" title="Kam qolgan tovarlar" value={d.lowStockCount} note={`Jami mahsulot: ${d.totalProducts}`} color={d.lowStockCount ? 'text-rose-600' : undefined} />
            {boss && (
              <>
                <Kpi to="/finance" title="Bu oy tushum" value={money(d.monthRevenue)} note={`Bugun ${money(d.todayRevenue)}`} />
                <Kpi to="/finance" title="Olingan to‘lov" value={money(d.advanceCollected)} note={`Kutilmoqda: ${money(d.advanceDue)}`} color="text-emerald-600" />
                <Kpi to="/finance" title="Qoldiq to‘lovlar" value={money(d.remainingDue)} note="Yetkazilganda olinadi" color="text-amber-600" />
                <Kpi to="/finance" title="Bu oy taxminiy foyda" value={money(d.monthProfit)} note={d.monthProfit ? 'Foyda foizi bo‘yicha' : 'Foizni «Tariflar va tillar»da belgilang'} color="text-brand-600" />
              </>
            )}
            <Kpi to="/customers" title="Mijozlar" value={d.totalCustomers} note="Ro‘yxatdan o‘tgan" />
            <Kpi to="/sellers" title="Sotuvchi arizalari" value={d.pendingSellers} note="Ko‘rib chiqilishi kerak" color={d.pendingSellers ? 'text-amber-600' : undefined} />
          </div>

          <TrendCharts />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className={`${card} lg:col-span-2 space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-primary-900">So‘nggi buyurtmalar</h2>
                <Link to="/orders" className="text-xs font-bold text-brand-600 hover:underline">Barchasi →</Link>
              </div>
              {d.recentOrders.length === 0 && <p className="text-xs text-slate-500">Hali buyurtma yo‘q</p>}
              <div className="divide-y divide-slate-100 text-xs">
                {d.recentOrders.map((o) => (
                  <div key={o.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-primary-900 flex items-center gap-1">{o.orderNumber} <CopyButton value={o.orderNumber} label="Buyurtma raqami" /> <span className="font-medium text-slate-500">• {o.recipient}</span></p>
                      <p className="text-slate-500">{money(o.total)}</p>
                    </div>
                    <StatusBadge status={o.status} />
                  </div>
                ))}
              </div>
            </div>
            <div className={`${card} space-y-4`}>
              <h2 className="text-base font-extrabold text-primary-900 flex items-center gap-2"><FiAlertTriangle className="text-amber-500" /> Kam qolgan</h2>
              {d.lowStock.length === 0 && <p className="text-xs text-slate-500">Hammasi yetarli</p>}
              <div className="space-y-2.5 text-xs">
                {d.lowStock.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3">
                    <span className="text-slate-700 truncate">{p.name}</span>
                    <span className={`px-2 py-0.5 rounded font-bold shrink-0 ${stockColor(p.stock)}`}>{p.stock} ta</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </QueryState>
  );
};

export default Dashboard;
