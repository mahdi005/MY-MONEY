export const CURRENCIES = {
  EUR: { symbol: '€', rate: 1, pos: 'suffix' },
  USD: { symbol: '$', rate: 1.09, pos: 'prefix' },
  TND: { symbol: 'DT', rate: 3.38, pos: 'suffix' },
  GBP: { symbol: '£', rate: 0.85, pos: 'prefix' }
};

export const BUDGET_CATS = [
  'Alimentation',
  'Transport',
  'Logement',
  'Loisirs',
  'Études',
  'Santé',
  'Shopping',
  'Abonnements',
  'Autres'
];

export const ALL_CATS = [...BUDGET_CATS, 'Salaire & Revenus'];

export const COLORS = {
  Alimentation: '#D6B879',
  Transport: '#60A5FA',
  Logement: '#A78BFA',
  Loisirs: '#F472B6',
  Études: '#38BDF8',
  Santé: '#34D399',
  Shopping: '#FB923C',
  Abonnements: '#94A3B8',
  'Salaire & Revenus': '#10B981',
  Autres: '#CBD5E1'
};

export const PAYMENT_METHODS = ['Carte Bancaire', 'Virement', 'Espèces', 'Apple Pay'];

export const CURRENT_MONTH_KEY = '2026-11';
export const REF_DATE_STR = '2026-11-22';

export const SEED_TX = [
  { id: '1', title: 'Salaire Principal', amount: 4650, category: 'Salaire & Revenus', date: '2026-11-01', type: 'income', payment: 'Virement', desc: 'Virement mensuel' },
  { id: '2', title: 'Loyer Résidence', amount: 1380, category: 'Logement', date: '2026-11-03', type: 'expense', payment: 'Virement', desc: 'Loyer + charges' },
  { id: '3', title: 'Marché & Courses', amount: 185, category: 'Alimentation', date: '2026-11-05', type: 'expense', payment: 'Apple Pay', desc: '' },
  { id: '4', title: 'Abonnement Cloud & Fibre', amount: 68, category: 'Abonnements', date: '2026-11-07', type: 'expense', payment: 'Carte Bancaire', desc: '' },
  { id: '5', title: 'Transport & Mobilité', amount: 142, category: 'Transport', date: '2026-11-09', type: 'expense', payment: 'Carte Bancaire', desc: '' },
  { id: '6', title: 'Mission Conseil', amount: 950, category: 'Salaire & Revenus', date: '2026-11-11', type: 'income', payment: 'Virement', desc: '' },
  { id: '7', title: 'Soirée & Culture', amount: 240, category: 'Loisirs', date: '2026-11-13', type: 'expense', payment: 'Carte Bancaire', desc: '' },
  { id: '8', title: 'Formation & Ouvrages', amount: 210, category: 'Études', date: '2026-11-15', type: 'expense', payment: 'Carte Bancaire', desc: '' },
  { id: '9', title: 'Boutique & Garde-Robe', amount: 390, category: 'Shopping', date: '2026-11-18', type: 'expense', payment: 'Carte Bancaire', desc: '' },
  { id: '10', title: 'Salaire Octobre', amount: 4650, category: 'Salaire & Revenus', date: '2026-10-01', type: 'income', payment: 'Virement', desc: '' },
  { id: '11', title: 'Loyer Octobre', amount: 1380, category: 'Logement', date: '2026-10-03', type: 'expense', payment: 'Virement', desc: '' },
  { id: '12', title: 'Dépenses Octobre', amount: 780, category: 'Alimentation', date: '2026-10-14', type: 'expense', payment: 'Carte Bancaire', desc: '' },
  { id: '13', title: 'Salaire Septembre', amount: 4650, category: 'Salaire & Revenus', date: '2026-09-01', type: 'income', payment: 'Virement', desc: '' },
  { id: '14', title: 'Loyer Septembre', amount: 1380, category: 'Logement', date: '2026-09-03', type: 'expense', payment: 'Virement', desc: '' },
  { id: '15', title: 'Salaire Août', amount: 4500, category: 'Salaire & Revenus', date: '2026-08-01', type: 'income', payment: 'Virement', desc: '' },
  { id: '16', title: 'Loyer & Été Août', amount: 1650, category: 'Logement', date: '2026-08-10', type: 'expense', payment: 'Virement', desc: '' }
];

export const SEED_BUDGETS = {
  Alimentation: 500,
  Transport: 300,
  Logement: 1450,
  Loisirs: 280,
  Études: 250,
  Santé: 200,
  Shopping: 420,
  Abonnements: 100,
  Autres: 200
};

export const SEED_GOALS = [
  { id: 'g1', name: 'Réserve de Sécurité', target: 15000, saved: 11400, date: '2027-03-01', history: [{ date: '2026-11-05', amount: 1500, note: 'Apport mensuel' }] },
  { id: 'g2', name: 'Ordinateur Portable Pro', target: 3200, saved: 2400, date: '2027-01-15', history: [{ date: '2026-11-12', amount: 600, note: 'Épargne tech' }] },
  { id: 'g3', name: 'Voyage Japon', target: 5000, saved: 2100, date: '2027-05-20', history: [{ date: '2026-10-20', amount: 1100, note: 'Acompte voyage' }] }
];

export const DEFAULT_WIDGETS = {
  balance_chart: true,
  income_expense_chart: true,
  category_donut: true,
  savings_chart: true,
  recent_tx: true
};

const STORAGE_KEYS = {
  txs: 'mm_html_tx',
  budgets: 'mm_html_bg',
  goals: 'mm_html_gl',
  currency: 'mm_html_currency',
  widgets: 'mm_html_widgets'
};

export const STOCKAGE_EVENT = 'mm-stockage-change';

function safeParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function notifyChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STOCKAGE_EVENT));
  }
}

export function chargerTransactions() {
  const saved = safeParse(localStorage.getItem(STORAGE_KEYS.txs), null);
  return Array.isArray(saved) ? saved : SEED_TX.map((item) => ({ ...item }));
}

export function sauvegarderTransactions(txs) {
  localStorage.setItem(STORAGE_KEYS.txs, JSON.stringify(txs));
  notifyChange();
}

export function chargerBudgets() {
  const saved = safeParse(localStorage.getItem(STORAGE_KEYS.budgets), null);
  return saved && typeof saved === 'object' ? saved : { ...SEED_BUDGETS };
}

export function sauvegarderBudgets(budgets) {
  localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
  notifyChange();
}

export function chargerObjectifs() {
  const saved = safeParse(localStorage.getItem(STORAGE_KEYS.goals), null);
  return Array.isArray(saved) ? saved : JSON.parse(JSON.stringify(SEED_GOALS));
}

export function sauvegarderObjectifs(goals) {
  localStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(goals));
  notifyChange();
}

export function chargerDevise() {
  const saved = localStorage.getItem(STORAGE_KEYS.currency);
  return saved && CURRENCIES[saved] ? saved : 'EUR';
}

export function sauvegarderDevise(currency) {
  if (CURRENCIES[currency]) {
    localStorage.setItem(STORAGE_KEYS.currency, currency);
    notifyChange();
  }
}

export function chargerWidgets() {
  const saved = safeParse(localStorage.getItem(STORAGE_KEYS.widgets), null);
  return saved && typeof saved === 'object' ? { ...DEFAULT_WIDGETS, ...saved } : { ...DEFAULT_WIDGETS };
}

export function sauvegarderWidgets(widgets) {
  localStorage.setItem(STORAGE_KEYS.widgets, JSON.stringify(widgets));
  notifyChange();
}

export function chargerDonnees() {
  return {
    txs: chargerTransactions(),
    budgets: chargerBudgets(),
    goals: chargerObjectifs(),
    currency: chargerDevise(),
    widgets: chargerWidgets()
  };
}

export function reinitialiserDonnees() {
  localStorage.removeItem(STORAGE_KEYS.txs);
  localStorage.removeItem(STORAGE_KEYS.budgets);
  localStorage.removeItem(STORAGE_KEYS.goals);
  const txs = SEED_TX.map((item) => ({ ...item }));
  const budgets = { ...SEED_BUDGETS };
  const goals = JSON.parse(JSON.stringify(SEED_GOALS));
  notifyChange();
  return { txs, budgets, goals };
}

export function formaterMontant(eurVal, currency = 'EUR', withSign = false) {
  const c = CURRENCIES[currency] || CURRENCIES.EUR;
  const v = eurVal * c.rate;
  const num = Math.abs(v).toLocaleString('fr-FR', {
    minimumFractionDigits: currency === 'TND' ? 2 : 0,
    maximumFractionDigits: 2
  });
  const sign = withSign ? (v >= 0 ? '+ ' : '− ') : v < 0 ? '− ' : '';
  return c.pos === 'prefix' ? `${sign}${c.symbol}${num}` : `${sign}${num} ${c.symbol}`;
}

export function obtenirDepensesMois(txs, monthKey = CURRENT_MONTH_KEY) {
  const map = {};
  BUDGET_CATS.forEach((cat) => {
    map[cat] = 0;
  });
  txs
    .filter((t) => t.date.startsWith(monthKey) && t.type === 'expense')
    .forEach((t) => {
      if (map[t.category] !== undefined) {
        map[t.category] += t.amount;
      }
    });
  return map;
}

export function obtenirAlertesBudget(budgets, monthSpend, currency = 'EUR') {
  const alerts = [];
  BUDGET_CATS.forEach((cat) => {
    const lim = budgets[cat] || 0;
    const sp = monthSpend[cat] || 0;
    if (lim > 0) {
      const pct = Math.round((sp / lim) * 100);
      if (pct > 100) {
        alerts.push(`🔴 Dépassement ${cat} : ${pct}% (${formaterMontant(sp, currency)} / ${formaterMontant(lim, currency)})`);
      } else if (pct >= 80) {
        alerts.push(`🟡 Seuil ${cat} : ${pct}% (${formaterMontant(sp, currency)} / ${formaterMontant(lim, currency)})`);
      }
    }
  });
  return alerts;
}
