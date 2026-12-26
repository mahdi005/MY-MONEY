import { useState } from 'react';
import AmountModal from '../components/AmountModal';
import { useMoney } from '../context/useMoney';
import { CURRENCIES } from '../data/stockage';

export default function GoalsPage() {
  const { goals, currency, fmt, openGoalModal, addGoalContribution, deleteGoal } = useMoney();
  const [contributingGoal, setContributingGoal] = useState(null);

  const handleConfirmContribution = (val) => {
    if (!contributingGoal || val <= 0) return;
    const eur = Number((val / CURRENCIES[currency].rate).toFixed(2));
    addGoalContribution(contributingGoal.id, eur);
    setContributingGoal(null);
  };

  return (
    <section className="tab-panel space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#D6B879]">
            Architecture de capital
          </div>
          <h1 className="font-luxury text-3xl sm:text-4xl font-semibold text-[#F5F5F2] mt-1">
            Objectifs d’Épargne
          </h1>
        </div>
        <button
          type="button"
          onClick={openGoalModal}
          className="px-5 py-2.5 rounded-xl gold-btn text-xs self-start sm:self-auto"
        >
          + Créer un objectif
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {goals.map((g) => {
          const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
          return (
            <div key={g.id} className="luxury-card rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-luxury text-2xl font-semibold">{g.name}</h3>
                  <span className="text-xs text-[#8C929D] font-mono-num">
                    Échéance : {g.date}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => deleteGoal(g.id)}
                  className="text-xs text-[#F87171] hover:underline"
                >
                  Supprimer
                </button>
              </div>
              <div className="flex justify-between font-mono-num text-sm">
                <span className="text-[#D6B879] font-semibold">{fmt(g.saved)}</span>
                <span className="text-[#8C929D]">
                  sur {fmt(g.target)} ({pct}%)
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#080A0F] overflow-hidden">
                <div
                  style={{ width: `${pct}%` }}
                  className="h-full bg-gradient-to-r from-[#D6B879] to-[#34D399] rounded-full"
                />
              </div>
              <button
                type="button"
                onClick={() => setContributingGoal(g)}
                className="w-full py-2 rounded-xl bg-[#D6B879]/15 border border-[#D6B879]/40 text-[#D6B879] text-xs font-medium"
              >
                + Ajouter une contribution
              </button>
            </div>
          );
        })}
      </div>

      <AmountModal
        open={Boolean(contributingGoal)}
        title={`Contribution — ${contributingGoal?.name || ''}`}
        label={`Montant de la contribution (${CURRENCIES[currency].symbol})`}
        initialValue="250"
        onClose={() => setContributingGoal(null)}
        onConfirm={handleConfirmContribution}
      />
    </section>
  );
}
