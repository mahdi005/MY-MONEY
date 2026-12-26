import { useState } from 'react';
import AmountModal from '../components/AmountModal';
import { useMoney } from '../context/useMoney';
import { BUDGET_CATS, CURRENCIES } from '../data/stockage';

export default function BudgetsPage() {
  const { budgets, monthSpend, currency, fmt, updateBudgetLimit } = useMoney();
  const [editingCat, setEditingCat] = useState(null);

  const currentDisplayValue = editingCat
    ? ((budgets[editingCat] || 0) * CURRENCIES[currency].rate).toFixed(0)
    : '';

  const handleConfirmLimit = (val) => {
    if (!editingCat) return;
    const eurLimit = val / CURRENCIES[currency].rate;
    updateBudgetLimit(editingCat, eurLimit);
    setEditingCat(null);
  };

  return (
    <section className="tab-panel space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-[0.22em] text-[#D6B879]">
          Contrôle des allocations
        </div>
        <h1 className="font-luxury text-3xl sm:text-4xl font-semibold text-[#F5F5F2] mt-1">
          Gestion Budgétaire Mensuelle
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {BUDGET_CATS.map((cat) => {
          const lim = budgets[cat] || 0;
          const sp = monthSpend[cat] || 0;
          const pct = lim > 0 ? Math.round((sp / lim) * 100) : 0;
          const over = sp > lim;
          const barColor = over ? '#F87171' : pct >= 80 ? '#D6B879' : '#34D399';

          return (
            <div key={cat} className="luxury-card rounded-2xl p-5 space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-sm">{cat}</span>
                <span
                  className={`font-mono-num text-xs ${
                    over ? 'text-[#F87171]' : 'text-[#D6B879]'
                  }`}
                >
                  {pct}%
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#080A0F] overflow-hidden">
                <div
                  style={{ width: `${Math.min(100, pct)}%`, background: barColor }}
                  className="h-full rounded-full"
                />
              </div>
              <div className="flex justify-between text-xs font-mono-num text-[#8C929D]">
                <span>{fmt(sp)} dépensés</span>
                <span>Limite : {fmt(lim)}</span>
              </div>
              <button
                type="button"
                onClick={() => setEditingCat(cat)}
                className="text-xs text-[#D6B879] hover:underline"
              >
                Modifier la limite
              </button>
            </div>
          );
        })}
      </div>

      <AmountModal
        open={Boolean(editingCat)}
        title={`Budget — ${editingCat || ''}`}
        label={`Nouvelle limite mensuelle (${CURRENCIES[currency].symbol})`}
        initialValue={currentDisplayValue}
        onClose={() => setEditingCat(null)}
        onConfirm={handleConfirmLimit}
      />
    </section>
  );
}
