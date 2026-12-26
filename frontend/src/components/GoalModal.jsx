import { useState } from 'react';
import { useMoney } from '../context/useMoney';
import { CURRENCIES } from '../data/stockage';

function GoalModalForm({ currency, onClose, onCreate }) {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [saved, setSaved] = useState('0');
  const [date, setDate] = useState('2027-06-30');

  const handleSubmit = (e) => {
    e.preventDefault();
    const rate = CURRENCIES[currency].rate;
    const cleanName = name.trim();
    const targetVal = parseFloat(target);
    const savedVal = parseFloat(saved) || 0;
    if (!cleanName || Number.isNaN(targetVal) || targetVal <= 0) return;

    onCreate({
      name: cleanName,
      target: Number((targetVal / rate).toFixed(2)),
      saved: Number((savedVal / rate).toFixed(2)),
      date
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="luxury-card border-[#D6B879]/40 rounded-2xl max-w-lg w-full p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="font-luxury text-2xl font-semibold text-[#F5F5F2]">
            Nouvel Objectif d’Épargne
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[#8C929D] hover:text-white"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-[10px] text-[#8C929D] uppercase mb-1">
              Nom de l’objectif *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Acheter un ordinateur"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#080A0F] border border-white/10 rounded-xl px-3 py-2 text-[#F5F5F2]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-[#8C929D] uppercase mb-1">
                Montant cible *
              </label>
              <input
                type="number"
                min="1"
                required
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="w-full bg-[#080A0F] border border-white/10 rounded-xl px-3 py-2 font-mono-num text-[#F5F5F2]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#8C929D] uppercase mb-1">
                Déjà économisé
              </label>
              <input
                type="number"
                min="0"
                value={saved}
                onChange={(e) => setSaved(e.target.value)}
                className="w-full bg-[#080A0F] border border-white/10 rounded-xl px-3 py-2 font-mono-num text-[#F5F5F2]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-[#8C929D] uppercase mb-1">
              Date cible *
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-[#080A0F] border border-white/10 rounded-xl px-3 py-2 text-[#F5F5F2]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/5 text-[#8C929D]"
            >
              Annuler
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl gold-btn">
              Créer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function GoalModal() {
  const { goalModalOpen, closeGoalModal, createGoal, currency } = useMoney();

  if (!goalModalOpen) return null;

  return (
    <GoalModalForm
      key={currency}
      currency={currency}
      onClose={closeGoalModal}
      onCreate={createGoal}
    />
  );
}
