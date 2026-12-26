import { useState } from 'react';

function AmountModalForm({ title, label, initialValue, onClose, onConfirm }) {
  const [value, setValue] = useState(String(initialValue ?? ''));

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsed = parseFloat(value);
    if (Number.isNaN(parsed) || parsed < 0) return;
    onConfirm(parsed);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="luxury-card border-[#D6B879]/40 rounded-2xl max-w-md w-full p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="font-luxury text-2xl font-semibold text-[#F5F5F2]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[#8C929D] hover:text-white"
          >
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[10px] text-[#8C929D] uppercase mb-1">{label}</label>
            <input
              type="number"
              step="any"
              min="0"
              required
              autoFocus
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full bg-[#080A0F] border border-white/10 rounded-xl px-3 py-2 font-mono-num text-[#F5F5F2]"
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
              Valider
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AmountModal({ open, title, label, initialValue = '', onClose, onConfirm }) {
  if (!open) return null;

  return (
    <AmountModalForm
      key={`${title}-${initialValue}`}
      title={title}
      label={label}
      initialValue={initialValue}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}
