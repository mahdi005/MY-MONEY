import { useMemo } from 'react';
import KpiCard from '../components/KpiCard';
import { useMoney } from '../context/useMoney';
import { COLORS } from '../data/stockage';

const RANGES = [
  { key: '7d', label: '7 jours', days: 7 },
  { key: '30d', label: '30 jours', days: 30 },
  { key: '3m', label: '3 mois', days: 92 },
  { key: '6m', label: '6 mois', days: 183 },
  { key: '1y', label: '1 année', days: 365 }
];

export default function AnalyticsPage() {
  const { txs, analyticsRange, setAnalyticsRange, fmt } = useMoney();

  const { days, inc, exp, ratePct, sorted } = useMemo(() => {
    const found = RANGES.find((r) => r.key === analyticsRange) || RANGES[2];
    const ref = new Date('2026-11-22T23:59:59');
    const list = txs.filter((t) => {
      const d = (ref - new Date(t.date)) / (1000 * 3600 * 24);
      return d >= 0 && d <= found.days;
    });
    const incomeTotal = list
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const expenseTotal = list
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    const pct =
      incomeTotal > 0 ? Math.max(0, Math.round(((incomeTotal - expenseTotal) / incomeTotal) * 100)) : 0;

    const byCat = {};
    list
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        byCat[t.category] = (byCat[t.category] || 0) + t.amount;
      });

    return {
      days: found.days,
      inc: incomeTotal,
      exp: expenseTotal,
      ratePct: pct,
      sorted: Object.entries(byCat).sort((a, b) => b[1] - a[1])
    };
  }, [txs, analyticsRange]);

  return (
    <section className="tab-panel space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#D6B879]">
            Centre d’intelligence analytique
          </div>
          <h1 className="font-luxury text-3xl sm:text-4xl font-semibold text-[#F5F5F2] mt-1">
            Statistiques &amp; Analyses Avancées
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setAnalyticsRange(r.key)}
              className={
                analyticsRange === r.key
                  ? 'px-3.5 py-2 rounded-xl text-xs gold-btn'
                  : 'px-3.5 py-2 rounded-xl text-xs bg-[#11151D] border border-white/10 text-[#8C929D]'
              }
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Taux d’épargne" value={`${ratePct}%`} valueClassName="text-[#D6B879]" />
        <KpiCard label="Moyenne / jour" value={fmt(exp / days)} />
        <KpiCard label="Revenus période" value={fmt(inc)} valueClassName="text-[#34D399]" />
        <KpiCard label="Dépenses période" value={fmt(exp)} valueClassName="text-[#F87171]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="luxury-card rounded-2xl p-6 space-y-3">
          <h3 className="text-sm font-semibold">Dépenses par catégorie</h3>
          {sorted.map(([c, v]) => (
            <div key={c} className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span>{c}</span>
                <span className="font-mono-num">{fmt(v)}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#080A0F] overflow-hidden">
                <div
                  style={{
                    width: `${Math.round((v / (exp || 1)) * 100)}%`,
                    background: COLORS[c] || '#D6B879'
                  }}
                  className="h-full rounded-full"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="luxury-card rounded-2xl p-6 space-y-3">
          <h3 className="text-sm font-semibold">Synthèse de la période</h3>
          <p className="text-xs text-[#8C929D] leading-relaxed">
            Sur {days} jours analysés, votre solde net est de{' '}
            <strong className="text-[#F5F5F2] font-mono-num">{fmt(inc - exp, true)}</strong>. Vos
            principales charges proviennent de{' '}
            <strong className="text-[#D6B879]">{sorted[0]?.[0] || 'N/A'}</strong>.
          </p>
        </div>
      </div>
    </section>
  );
}
