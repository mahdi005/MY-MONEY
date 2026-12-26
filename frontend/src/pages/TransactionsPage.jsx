import { useMemo, useState } from 'react';
import { useMoney } from '../context/useMoney';
import { ALL_CATS, CURRENCIES } from '../data/stockage';

export default function TransactionsPage() {
  const { txs, currency, fmt, openTxModal, deleteTransaction } = useMoney();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [type, setType] = useState('ALL');
  const [sort, setSort] = useState('date-desc');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [minAmt, setMinAmt] = useState('');
  const [maxAmt, setMaxAmt] = useState('');

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    const minA = parseFloat(minAmt);
    const maxA = parseFloat(maxAmt);
    const rate = CURRENCIES[currency].rate;

    return txs
      .filter((t) => {
        if (q && !t.title.toLowerCase().includes(q)) return false;
        if (category !== 'ALL' && t.category !== category) return false;
        if (type !== 'ALL' && t.type !== type) return false;
        if (dateFrom && t.date < dateFrom) return false;
        if (dateTo && t.date > dateTo) return false;
        const conv = t.amount * rate;
        if (!Number.isNaN(minA) && conv < minA) return false;
        if (!Number.isNaN(maxA) && conv > maxA) return false;
        return true;
      })
      .sort((a, b) => {
        if (sort === 'date-desc') return b.date.localeCompare(a.date);
        if (sort === 'date-asc') return a.date.localeCompare(b.date);
        if (sort === 'amount-desc') return b.amount - a.amount;
        return a.amount - b.amount;
      });
  }, [txs, search, category, type, sort, dateFrom, dateTo, minAmt, maxAmt, currency]);

  const clearFilters = () => {
    setSearch('');
    setCategory('ALL');
    setType('ALL');
    setDateFrom('');
    setDateTo('');
    setMinAmt('');
    setMaxAmt('');
  };

  return (
    <section className="tab-panel space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#D6B879]">
            Registre des flux
          </div>
          <h1 className="font-luxury text-3xl sm:text-4xl font-semibold text-[#F5F5F2] mt-1">
            Gestion des Transactions
          </h1>
        </div>
        <button
          type="button"
          onClick={() => openTxModal('expense')}
          className="px-5 py-2.5 rounded-xl gold-btn text-xs self-start sm:self-auto"
        >
          + Ajouter une transaction
        </button>
      </div>

      <div className="luxury-card rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un titre..."
            className="bg-[#080A0F] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-[#F5F5F2] focus:outline-none focus:border-[#D6B879]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-[#080A0F] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-[#F5F5F2]"
          >
            <option value="ALL">Toutes les catégories</option>
            {ALL_CATS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="bg-[#080A0F] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-[#F5F5F2]"
          >
            <option value="ALL">Revenus &amp; Dépenses</option>
            <option value="income">Revenus uniquement</option>
            <option value="expense">Dépenses uniquement</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-[#080A0F] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-[#F5F5F2]"
          >
            <option value="date-desc">Plus récentes</option>
            <option value="date-asc">Plus anciennes</option>
            <option value="amount-desc">Montant décroissant</option>
            <option value="amount-asc">Montant croissant</option>
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="bg-[#080A0F] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-[#F5F5F2]"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="bg-[#080A0F] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-[#F5F5F2]"
          />
          <input
            type="number"
            value={minAmt}
            onChange={(e) => setMinAmt(e.target.value)}
            placeholder="Montant min"
            className="bg-[#080A0F] border border-white/10 rounded-xl px-3 py-1.5 text-xs font-mono-num text-[#F5F5F2]"
          />
          <input
            type="number"
            value={maxAmt}
            onChange={(e) => setMaxAmt(e.target.value)}
            placeholder="Montant max"
            className="bg-[#080A0F] border border-white/10 rounded-xl px-3 py-1.5 text-xs font-mono-num text-[#F5F5F2]"
          />
          <button
            type="button"
            onClick={clearFilters}
            className="col-span-2 sm:col-span-1 py-1.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-[#8C929D] hover:text-white"
          >
            Réinitialiser
          </button>
        </div>
      </div>

      <div className="luxury-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#8C929D] bg-[#080A0F]/40">
                <th className="py-3.5 px-5">Titre</th>
                <th className="py-3.5 px-4">Catégorie</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Moyen</th>
                <th className="py-3.5 px-4 text-right">Montant</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-5 font-medium">{t.title}</td>
                  <td className="py-3.5 px-4 text-[#8C929D]">{t.category}</td>
                  <td className="py-3.5 px-4 font-mono-num text-[#8C929D]">{t.date}</td>
                  <td className="py-3.5 px-4 text-[#8C929D]">{t.payment}</td>
                  <td
                    className={`py-3.5 px-4 text-right font-mono-num font-semibold ${
                      t.type === 'income' ? 'text-[#34D399]' : 'text-[#F87171]'
                    }`}
                  >
                    {fmt(t.type === 'income' ? t.amount : -t.amount, true)}
                  </td>
                  <td className="py-3.5 px-5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openTxModal(t.type, t)}
                      className="text-[#D6B879] hover:underline"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTransaction(t.id)}
                      className="text-[#F87171] hover:underline"
                    >
                      Suppr.
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
