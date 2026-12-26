import { useState } from 'react';
import { useMoney } from '../context/useMoney';
import { ALL_CATS, CURRENCIES, PAYMENT_METHODS, REF_DATE_STR } from '../data/stockage';

function TransactionModalForm({ defaultType, editingTx, currency, onClose, onSave }) {
  const [type, setType] = useState(editingTx ? editingTx.type : defaultType || 'expense');
  const [title, setTitle] = useState(editingTx ? editingTx.title : '');
  const [amount, setAmount] = useState(
    editingTx ? (editingTx.amount * CURRENCIES[currency].rate).toFixed(2) : ''
  );
  const [category, setCategory] = useState(
    editingTx
      ? editingTx.category
      : defaultType === 'income'
        ? 'Salaire & Revenus'
        : 'Alimentation'
  );
  const [date, setDate] = useState(editingTx ? editingTx.date : REF_DATE_STR);
  const [payment, setPayment] = useState(editingTx ? editingTx.payment : 'Carte Bancaire');
  const [desc, setDesc] = useState(editingTx?.desc || '');

  const handleTypeSwitch = (nextType) => {
    setType(nextType);
    if (!editingTx) {
      setCategory(nextType === 'income' ? 'Salaire & Revenus' : 'Alimentation');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const amtInput = parseFloat(amount);
    if (!cleanTitle || Number.isNaN(amtInput) || amtInput <= 0) return;

    const eurAmount = Number((amtInput / CURRENCIES[currency].rate).toFixed(2));
    onSave(
      {
        title: cleanTitle,
        amount: eurAmount,
        category,
        date,
        type,
        payment,
        desc: desc.trim()
      },
      editingTx ? editingTx.id : null
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="luxury-card border-[#D6B879]/40 rounded-2xl max-w-lg w-full p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="font-luxury text-2xl font-semibold text-[#F5F5F2]">
            {editingTx ? 'Modifier la Transaction' : 'Nouvelle Transaction'}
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
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#080A0F]">
            <button
              type="button"
              onClick={() => handleTypeSwitch('expense')}
              className={
                type === 'expense'
                  ? 'py-2 rounded-lg bg-[#F87171]/20 text-[#F87171] font-medium'
                  : 'py-2 rounded-lg text-[#8C929D] font-medium'
              }
            >
              Dépense
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('income')}
              className={
                type === 'income'
                  ? 'py-2 rounded-lg bg-[#34D399]/20 text-[#34D399] font-medium'
                  : 'py-2 rounded-lg text-[#8C929D] font-medium'
              }
            >
              Revenu
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-[#8C929D] uppercase mb-1">Titre *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[#080A0F] border border-white/10 rounded-xl px-3 py-2 text-[#F5F5F2]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#8C929D] uppercase mb-1">Montant *</label>
              <input
                type="number"
                step="any"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-[#080A0F] border border-white/10 rounded-xl px-3 py-2 font-mono-num text-[#F5F5F2]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-[#8C929D] uppercase mb-1">Catégorie</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#080A0F] border border-white/10 rounded-xl px-3 py-2 text-[#F5F5F2]"
              >
                {ALL_CATS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-[#8C929D] uppercase mb-1">Date *</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#080A0F] border border-white/10 rounded-xl px-3 py-2 text-[#F5F5F2]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-[#8C929D] uppercase mb-1">
              Moyen de paiement
            </label>
            <select
              value={payment}
              onChange={(e) => setPayment(e.target.value)}
              className="w-full bg-[#080A0F] border border-white/10 rounded-xl px-3 py-2 text-[#F5F5F2]"
            >
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm} value={pm}>
                  {pm}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-[#8C929D] uppercase mb-1">
              Description (facultative)
            </label>
            <input
              type="text"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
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
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TransactionModal() {
  const { txModal, closeTxModal, saveTransaction, currency } = useMoney();
  const { open, defaultType, editingTx } = txModal;

  if (!open) return null;

  return (
    <TransactionModalForm
      key={`${editingTx?.id || 'new'}-${defaultType}-${currency}`}
      defaultType={defaultType}
      editingTx={editingTx}
      currency={currency}
      onClose={closeTxModal}
      onSave={saveTransaction}
    />
  );
}
