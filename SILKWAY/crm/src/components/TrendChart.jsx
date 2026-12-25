import { useEffect, useRef, useState } from 'react';
import { card } from '../lib/ui';

const HEIGHT = 190;
const PAD = { top: 14, right: 8, bottom: 22, left: 44 };
const GRID = '#E8EDF3';
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const axisNumber = (v) => (v < 10000 ? v.toLocaleString('ru-RU') : compact.format(v));
const dayMonth = (date) => `${date.slice(8)}.${date.slice(5, 7)}`;

/** 0 dan boshlanadigan yumaloq bo'linmalar: 0 / 5 / 10 */
const ticksFor = (max) => {
  const raw = Math.max(max, 1) / 4;
  const base = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(1, [1, 2, 2.5, 5, 10].map((n) => n * base).find((n) => n >= raw));
  return Array.from({ length: Math.ceil(Math.max(max, 1) / step) + 1 }, (_, i) => i * step);
};

const useWidth = () => {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
};

/** Kunlik bitta ko'rsatkich. items: [{ date: 'YYYY-MM-DD', [field] }], kind: 'bar' | 'area' */
const TrendChart = ({ title, total, items, field, format, color, kind = 'bar', isStale }) => {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);
  const [showTable, setShowTable] = useState(false);

  const values = items.map((d) => d[field]);
  const ticks = ticksFor(Math.max(...values));
  const top = ticks.at(-1);
  const plotWidth = Math.max(0, width - PAD.left - PAD.right);
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const band = plotWidth / items.length;
  const x = (i) => PAD.left + band * (i + 0.5);
  const y = (v) => PAD.top + plotHeight * (1 - v / top);
  const bar = Math.min(24, Math.max(1, band - 2));
  const labelEvery = Math.ceil(items.length / Math.max(2, Math.floor(plotWidth / 56)));

  const line = values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join('');
  const column = (v, i) => {
    const r = Math.min(4, bar / 2, y(0) - y(v));
    const left = x(i) - bar / 2;
    return `M${left},${y(0)}V${y(v) + r}Q${left},${y(v)} ${left + r},${y(v)}H${left + bar - r}Q${left + bar},${y(v)} ${left + bar},${y(v) + r}V${y(0)}Z`;
  };
  const point = (e) => {
    const { left } = e.currentTarget.getBoundingClientRect();
    setActive(Math.min(items.length - 1, Math.max(0, Math.floor((e.clientX - left - PAD.left) / band))));
  };
  const onKeyDown = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setActive((i) => Math.min(items.length - 1, Math.max(0, (i ?? items.length - 1) + (i === null ? 0 : step))));
  };
  const current = active === null ? null : items[active];

  return (
    <div className={`${card} space-y-3 min-w-0`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xs font-bold text-slate-500">{title}</h2>
          <p className="text-xl font-black text-primary-900">{total}</p>
        </div>
        <button type="button" onClick={() => setShowTable(!showTable)} aria-pressed={showTable} className="text-[11px] font-bold text-slate-500 hover:text-brand-600">
          {showTable ? 'Grafik' : 'Jadval'}
        </button>
      </div>
      <div ref={ref} className={`relative transition-opacity ${isStale ? 'opacity-50' : ''}`} style={{ minHeight: HEIGHT }}>
        {showTable ? (
          <div className="overflow-y-auto" style={{ maxHeight: HEIGHT }}>
            <table className="w-full text-left text-xs tabular-nums">
              <thead><tr className="text-slate-400"><th className="py-1.5">Kun</th><th className="text-right">{title}</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {[...items].reverse().map((d) => <tr key={d.date}><td className="py-1.5 text-slate-600">{dayMonth(d.date)}</td><td className="text-right font-bold text-primary-900">{format(d[field])}</td></tr>)}
              </tbody>
            </table>
          </div>
        ) : width > 0 && (
          <>
            <svg
              width={width}
              height={HEIGHT}
              role="img"
              tabIndex={0}
              aria-label={`${title}: jami ${total}, ${items.length} kun. Kunlarni ko‘rish uchun chap va o‘ng tugmalarni bosing`}
              onPointerMove={point}
              onPointerLeave={() => setActive(null)}
              onKeyDown={onKeyDown}
              onBlur={() => setActive(null)}
              className="block touch-pan-y outline-none focus-visible:ring-2 ring-brand-300 rounded-lg"
            >
              {ticks.map((v) => (
                <g key={v}>
                  <line x1={PAD.left} x2={width - PAD.right} y1={y(v)} y2={y(v)} stroke={GRID} />
                  <text x={PAD.left - 8} y={y(v) + 3.5} textAnchor="end" className="fill-slate-500 text-[10px] tabular-nums">{axisNumber(v)}</text>
                </g>
              ))}
              {items.map((d, i) => (items.length - 1 - i) % labelEvery === 0 && (
                <text key={d.date} x={x(i)} y={HEIGHT - 6} textAnchor={i === items.length - 1 && band < 30 ? 'end' : 'middle'} className="fill-slate-500 text-[10px] tabular-nums">{dayMonth(d.date)}</text>
              ))}
              {kind === 'bar' ? (
                values.map((v, i) => v > 0 && <path key={items[i].date} d={column(v, i)} fill={color} opacity={active === null || active === i ? 1 : 0.45} />)
              ) : (
                <>
                  <path d={`${line}L${x(items.length - 1)},${y(0)}L${x(0)},${y(0)}Z`} fill={color} opacity="0.1" />
                  <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                  {current && <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} stroke="#94A3B8" />}
                  <circle cx={x(active ?? items.length - 1)} cy={y(values[active ?? items.length - 1])} r="4.5" fill={color} stroke="#FFFFFF" strokeWidth="2" />
                </>
              )}
            </svg>
            {current && (
              <div
                role="status"
                className="absolute top-0 px-3 py-2 rounded-xl bg-primary-900 text-white text-xs shadow-modal pointer-events-none whitespace-nowrap"
                style={x(active) > width / 2 ? { right: width - x(active) + 10 } : { left: x(active) + 10 }}
              >
                <p className="font-black">{format(current[field])}</p>
                <p className="text-slate-300">{dayMonth(current.date)}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TrendChart;
