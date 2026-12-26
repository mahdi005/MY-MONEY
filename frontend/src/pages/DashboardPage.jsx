import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import KpiCard from '../components/KpiCard';
import { useMoney } from '../context/useMoney';
import { COLORS } from '../data/stockage';

const WIDGET_LABELS = {
  balance_chart: 'Évolution du solde',
  income_expense_chart: 'Revenus vs Dépenses',
  category_donut: 'Répartition dépenses',
  savings_chart: 'Évolution économies',
  recent_tx: 'Transactions récentes'
};

const MONTHS = [
  { k: '2026-08', l: 'Août' },
  { k: '2026-09', l: 'Sept.' },
  { k: '2026-10', l: 'Oct.' },
  { k: '2026-11', l: 'Nov.' }
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const [customizerOpen, setCustomizerOpen] = useState(false);

  const {
    txs,
    goals,
    widgets,
    toggleWidget,
    openTxModal,
    fmt,
    totalBalance,
    periodTxs,
    monthSpend,
    monthExpTotal,
    budgetTotal
  } = useMoney();

  const pIncome = useMemo(
    () => periodTxs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
    [periodTxs]
  );
  const pExpense = useMemo(
    () => periodTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    [periodTxs]
  );
  const totalSavings = useMemo(
    () => goals.reduce((s, g) => s + g.saved, 0),
    [goals]
  );

  const series = useMemo(() => {
    let bal = 8400;
    return MONTHS.map((m) => {
      const list = txs.filter((t) => t.date.startsWith(m.k));
      const inc = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const exp = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      bal += inc - exp;
      return { label: m.l, inc, exp, bal, sav: Math.max(0, inc - exp) };
    });
  }, [txs]);

  const balancePoints = useMemo(() => {
    const maxB = Math.max(...series.map((s) => s.bal), 1);
    const minB = Math.min(...series.map((s) => s.bal)) * 0.85;
    return series.map((s, i) => ({
      ...s,
      x: 45 + (i / 3) * 380,
      y: 145 - ((s.bal - minB) / Math.max(1, maxB - minB)) * 105
    }));
  }, [series]);

  const maxBar = useMemo(
    () => Math.max(...series.flatMap((s) => [s.inc, s.exp]), 1),
    [series]
  );

  const maxSav = useMemo(() => Math.max(...series.map((s) => s.sav), 1), [series]);

  const donutEntries = useMemo(
    () =>
      Object.entries(monthSpend)
        .filter(([, v]) => v > 0)
        .sort((a, b) => b[1] - a[1]),
    [monthSpend]
  );

  const donutCircles = useMemo(() => {
    const r = 52;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    return donutEntries.map(([cat, val]) => {
      const dash = (val / (monthExpTotal || 1)) * circ;
      const item = { cat, dash, circ, offset, r };
      offset += dash;
      return item;
    });
  }, [donutEntries, monthExpTotal]);

  return (
    <section className="tab-panel space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#D6B879]">
            Vue d’ensemble patrimoniale
          </div>
          <h1 className="font-luxury text-3xl sm:text-4xl font-semibold text-[#F5F5F2] mt-1">
            Tableau de Bord Financier
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setCustomizerOpen((prev) => !prev)}
            className="px-4 py-2 rounded-xl bg-[#11151D] border border-white/10 hover:border-[#D6B879]/40 text-xs text-[#8C929D] hover:text-[#F5F5F2]"
          >
            Personnaliser le Dashboard
          </button>
          <button
            type="button"
            onClick={() => openTxModal('income')}
            className="px-4 py-2 rounded-xl bg-[#34D399]/15 border border-[#34D399]/40 text-[#34D399] text-xs font-medium"
          >
            + Revenu
          </button>
          <button
            type="button"
            onClick={() => openTxModal('expense')}
            className="px-4 py-2 rounded-xl gold-btn text-xs"
          >
            + Dépense
          </button>
        </div>
      </div>

      {/* Widget Customizer */}
      {customizerOpen && (
        <div className="luxury-card rounded-2xl p-5 border-[#D6B879]/40 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#D6B879]">
              Afficher / Masquer les modules
            </span>
            <button
              type="button"
              onClick={() => setCustomizerOpen(false)}
              className="text-xs text-[#8C929D] hover:text-white"
            >
              Fermer
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            {Object.entries(widgets).map(([key, visible]) => (
              <label
                key={key}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-[#080A0F] border border-white/10 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={visible}
                  onChange={() => toggleWidget(key)}
                  className="accent-[#D6B879]"
                />
                <span>{WIDGET_LABELS[key]}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* 5 KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          label="Solde Total"
          value={fmt(totalBalance)}
          sub="Liquidités nettes consolidées"
          subClassName="text-[#34D399]"
        />
        <KpiCard
          label="Revenus (Période)"
          value={fmt(pIncome, true)}
          valueClassName="text-[#34D399]"
          sub="Entrées enregistrées"
        />
        <KpiCard
          label="Dépenses (Période)"
          value={fmt(-pExpense, true)}
          valueClassName="text-[#F87171]"
          sub="Sorties sur la période"
        />
        <KpiCard
          label="Économies Cumulées"
          value={fmt(totalSavings)}
          valueClassName="text-[#D6B879]"
          sub={`Réparti sur ${goals.length} objectifs`}
        />
        <KpiCard
          label="Budget Restant (Mois)"
          value={fmt(budgetTotal - monthExpTotal)}
          sub={`Sur ${fmt(budgetTotal)} alloués`}
        />
      </div>

      {/* DASHBOARD WIDGETS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {widgets.balance_chart && (
          <div className="lg:col-span-6 luxury-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#F5F5F2]">Évolution du Solde</h3>
                <p className="text-xs text-[#8C929D]">Trajectoire nette consolidée (Août – Nov. 2026)</p>
              </div>
              <span className="font-mono-num text-xs text-[#D6B879]">{fmt(totalBalance)}</span>
            </div>
            <div className="w-full h-48">
              <svg viewBox="0 0 460 175" className="w-full h-full">
                <polyline
                  fill="none"
                  stroke="#D6B879"
                  strokeWidth="2.5"
                  points={balancePoints.map((p) => `${p.x},${p.y}`).join(' ')}
                />
                {balancePoints.map((p) => (
                  <g key={p.label}>
                    <circle cx={p.x} cy={p.y} r="4" fill="#080A0F" stroke="#D6B879" strokeWidth="2" />
                    <text
                      x={p.x}
                      y={p.y - 9}
                      textAnchor="middle"
                      fill="#F5F5F2"
                      fontSize="9"
                      className="font-mono-num"
                    >
                      {fmt(p.bal)}
                    </text>
                    <text x={p.x} y="168" textAnchor="middle" fill="#8C929D" fontSize="10">
                      {p.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        )}

        {widgets.income_expense_chart && (
          <div className="lg:col-span-6 luxury-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#F5F5F2]">Revenus contre Dépenses</h3>
                <p className="text-xs text-[#8C929D]">Comparaison mensuelle des flux</p>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="text-[#34D399]">● Revenus</span>
                <span className="text-[#F87171]">● Dépenses</span>
              </div>
            </div>
            <div className="h-48 flex items-end justify-around gap-4 pt-6 pb-2 border-b border-white/10">
              {series.map((s) => (
                <div key={s.label} className="flex flex-col items-center gap-2 flex-1">
                  <div className="flex items-end gap-2 h-32">
                    <div
                      style={{ height: `${Math.max(6, (s.inc / maxBar) * 120)}px` }}
                      className="w-6 rounded-t-lg bg-[#34D399]/80"
                    />
                    <div
                      style={{ height: `${Math.max(6, (s.exp / maxBar) * 120)}px` }}
                      className="w-6 rounded-t-lg bg-[#F87171]/80"
                    />
                  </div>
                  <span className="text-xs text-[#8C929D]">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {widgets.category_donut && (
          <div className="lg:col-span-6 luxury-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#F5F5F2]">Répartition des Dépenses</h3>
                <p className="text-xs text-[#8C929D]">Ventilation par catégorie (Mois en cours)</p>
              </div>
              <span className="font-mono-num text-xs text-[#F87171]">{fmt(monthExpTotal)}</span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-6 pt-2">
              <svg viewBox="0 0 140 140" className="w-36 h-36 -rotate-90 shrink-0">
                <circle
                  cx="70"
                  cy="70"
                  r="52"
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="15"
                />
                {donutCircles.map((c) => (
                  <circle
                    key={c.cat}
                    cx="70"
                    cy="70"
                    r={c.r}
                    fill="none"
                    stroke={COLORS[c.cat]}
                    strokeWidth="15"
                    strokeDasharray={`${c.dash} ${c.circ}`}
                    strokeDashoffset={-c.offset}
                  />
                ))}
              </svg>
              <div className="flex-1 w-full space-y-2 text-xs max-h-40 overflow-y-auto">
                {donutEntries.map(([cat, val]) => (
                  <div key={cat} className="flex justify-between">
                    <span className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: COLORS[cat] }}
                      />
                      {cat}
                    </span>
                    <span className="font-mono-num text-[#F5F5F2]">
                      {fmt(val)} ({Math.round((val / (monthExpTotal || 1)) * 100)}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {widgets.savings_chart && (
          <div className="lg:col-span-6 luxury-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#F5F5F2]">Évolution des Économies</h3>
                <p className="text-xs text-[#8C929D]">Capacité d’épargne nette mensuelle</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/objectifs')}
                className="text-xs text-[#D6B879] hover:underline"
              >
                Voir objectifs →
              </button>
            </div>
            <div className="space-y-3 pt-2">
              {series.map((s) => (
                <div key={s.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#8C929D]">{s.label}</span>
                    <span className="font-mono-num text-[#34D399]">{fmt(s.sav, true)}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#080A0F] overflow-hidden">
                    <div
                      style={{ width: `${Math.min(100, Math.round((s.sav / maxSav) * 100))}%` }}
                      className="h-full bg-[#D6B879] rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {widgets.recent_tx && (
          <div className="lg:col-span-12 luxury-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.2em] text-[#D6B879] uppercase">
                  RECENT TRANSACTIONS
                </span>
                <h3 className="text-base font-semibold text-[#F5F5F2]">
                  Dernières Opérations Enregistrées
                </h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('/transactions')}
                className="text-xs text-[#D6B879] hover:underline"
              >
                Toutes les transactions →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#8C929D]">
                    <th className="py-3 px-3">Opération</th>
                    <th className="py-3 px-3">Catégorie</th>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Moyen</th>
                    <th className="py-3 px-3 text-right">Montant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {periodTxs.slice(0, 5).map((t) => (
                    <tr key={t.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-3 font-medium">{t.title}</td>
                      <td className="py-3 px-3 text-[#8C929D]">{t.category}</td>
                      <td className="py-3 px-3 font-mono-num text-[#8C929D]">{t.date}</td>
                      <td className="py-3 px-3 text-[#8C929D]">{t.payment}</td>
                      <td
                        className={`py-3 px-3 text-right font-mono-num font-semibold ${
                          t.type === 'income' ? 'text-[#34D399]' : 'text-[#F87171]'
                        }`}
                      >
                        {fmt(t.type === 'income' ? t.amount : -t.amount, true)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
