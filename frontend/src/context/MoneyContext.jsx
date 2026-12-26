import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BUDGET_CATS,
  CURRENCIES,
  STOCKAGE_EVENT,
  chargerBudgets,
  chargerDevise,
  chargerObjectifs,
  chargerTransactions,
  chargerWidgets,
  formaterMontant,
  obtenirAlertesBudget,
  obtenirDepensesMois,
  reinitialiserDonnees,
  sauvegarderBudgets,
  sauvegarderDevise,
  sauvegarderObjectifs,
  sauvegarderTransactions,
  sauvegarderWidgets
} from '../data/stockage';
import { MoneyContext } from './moneyContextInstance';

export function MoneyProvider({ children }) {
  const [txs, setTxs] = useState(() => chargerTransactions());
  const [budgets, setBudgets] = useState(() => chargerBudgets());
  const [goals, setGoals] = useState(() => chargerObjectifs());
  const [currency, setCurrencyState] = useState(() => chargerDevise());
  const [widgets, setWidgetsState] = useState(() => chargerWidgets());

  const [globalPeriod, setGlobalPeriod] = useState('month');
  const [globalSearch, setGlobalSearch] = useState('');
  const [analyticsRange, setAnalyticsRange] = useState('3m');
  const [alertsOpen, setAlertsOpen] = useState(false);

  const [toast, setToast] = useState('');
  const [txModal, setTxModal] = useState({ open: false, defaultType: 'expense', editingTx: null });
  const [goalModalOpen, setGoalModalOpen] = useState(false);

  const syncFromStorage = useCallback(() => {
    setTxs(chargerTransactions());
    setBudgets(chargerBudgets());
    setGoals(chargerObjectifs());
    setCurrencyState(chargerDevise());
    setWidgetsState(chargerWidgets());
  }, []);

  useEffect(() => {
    window.addEventListener(STOCKAGE_EVENT, syncFromStorage);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      window.removeEventListener(STOCKAGE_EVENT, syncFromStorage);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, [syncFromStorage]);

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const fmt = useCallback(
    (eurVal, withSign = false) => formaterMontant(eurVal, currency, withSign),
    [currency]
  );

  const setCurrency = useCallback((val) => {
    if (!CURRENCIES[val]) return;
    setCurrencyState(val);
    sauvegarderDevise(val);
  }, []);

  const toggleWidget = useCallback((key) => {
    setWidgetsState((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      sauvegarderWidgets(next);
      return next;
    });
  }, []);

  const openTxModal = useCallback((defaultType = 'expense', editingTx = null) => {
    setTxModal({ open: true, defaultType, editingTx });
  }, []);

  const closeTxModal = useCallback(() => {
    setTxModal({ open: false, defaultType: 'expense', editingTx: null });
  }, []);

  const saveTransaction = useCallback(
    (payload, editingId = null) => {
      if (editingId) {
        const updated = txs.map((t) => (t.id === editingId ? { ...t, ...payload } : t));
        setTxs(updated);
        sauvegarderTransactions(updated);
        showToast('Transaction modifiée.');
      } else {
        const created = [{ id: String(Date.now()), ...payload }, ...txs];
        setTxs(created);
        sauvegarderTransactions(created);
        showToast('Transaction enregistrée.');
      }
      closeTxModal();
    },
    [txs, showToast, closeTxModal]
  );

  const deleteTransaction = useCallback(
    (id) => {
      const updated = txs.filter((t) => t.id !== id);
      setTxs(updated);
      sauvegarderTransactions(updated);
      showToast('Transaction supprimée.');
    },
    [txs, showToast]
  );

  const updateBudgetLimit = useCallback(
    (cat, newEurLimit) => {
      const updated = { ...budgets, [cat]: Number(newEurLimit.toFixed(2)) };
      setBudgets(updated);
      sauvegarderBudgets(updated);
      showToast(`Budget ${cat} mis à jour.`);
    },
    [budgets, showToast]
  );

  const openGoalModal = useCallback(() => setGoalModalOpen(true), []);
  const closeGoalModal = useCallback(() => setGoalModalOpen(false), []);

  const createGoal = useCallback(
    ({ name, target, saved, date }) => {
      const updated = [
        { id: String(Date.now()), name, target, saved, date, history: [] },
        ...goals
      ];
      setGoals(updated);
      sauvegarderObjectifs(updated);
      closeGoalModal();
      showToast('Objectif d’épargne créé.');
    },
    [goals, closeGoalModal, showToast]
  );

  const addGoalContribution = useCallback(
    (id, eurAmount) => {
      const today = new Date().toISOString().slice(0, 10);
      const updated = goals.map((g) =>
        g.id === id
          ? {
              ...g,
              saved: Number((g.saved + eurAmount).toFixed(2)),
              history: [...(g.history || []), { date: today, amount: eurAmount, note: 'Contribution' }]
            }
          : g
      );
      setGoals(updated);
      sauvegarderObjectifs(updated);
      showToast('Contribution ajoutée.');
    },
    [goals, showToast]
  );

  const deleteGoal = useCallback(
    (id) => {
      const updated = goals.filter((g) => g.id !== id);
      setGoals(updated);
      sauvegarderObjectifs(updated);
      showToast('Objectif supprimé.');
    },
    [goals, showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = reinitialiserDonnees();
    setTxs(fresh.txs);
    setBudgets(fresh.budgets);
    setGoals(fresh.goals);
    showToast('Données de démonstration réinitialisées.');
  }, [showToast]);

  const monthSpend = useMemo(() => obtenirDepensesMois(txs), [txs]);
  const monthExpTotal = useMemo(
    () => BUDGET_CATS.reduce((sum, cat) => sum + (monthSpend[cat] || 0), 0),
    [monthSpend]
  );
  const budgetTotal = useMemo(
    () => Object.values(budgets).reduce((a, b) => a + b, 0),
    [budgets]
  );
  const alerts = useMemo(
    () => obtenirAlertesBudget(budgets, monthSpend, currency),
    [budgets, monthSpend, currency]
  );

  const periodTxs = useMemo(() => {
    const q = globalSearch.toLowerCase().trim();
    const ref = new Date('2026-11-22T23:59:59');
    return txs.filter((t) => {
      if (q && !t.title.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
        return false;
      }
      if (globalPeriod === 'month') return t.date.startsWith('2026-11');
      const diff = (ref - new Date(t.date)) / (1000 * 3600 * 24);
      if (globalPeriod === '30d') return diff >= 0 && diff <= 30;
      if (globalPeriod === '3m') return diff >= 0 && diff <= 92;
      return t.date.startsWith('2026');
    });
  }, [txs, globalPeriod, globalSearch]);

  const totalBalance = useMemo(
    () => txs.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0),
    [txs]
  );

  const value = {
    txs,
    budgets,
    goals,
    currency,
    setCurrency,
    globalPeriod,
    setGlobalPeriod,
    globalSearch,
    setGlobalSearch,
    analyticsRange,
    setAnalyticsRange,
    widgets,
    toggleWidget,
    alertsOpen,
    setAlertsOpen,
    alerts,
    toast,
    showToast,
    txModal,
    openTxModal,
    closeTxModal,
    saveTransaction,
    deleteTransaction,
    updateBudgetLimit,
    goalModalOpen,
    openGoalModal,
    closeGoalModal,
    createGoal,
    addGoalContribution,
    deleteGoal,
    resetDemoData,
    fmt,
    monthSpend,
    monthExpTotal,
    budgetTotal,
    periodTxs,
    totalBalance
  };

  return <MoneyContext.Provider value={value}>{children}</MoneyContext.Provider>;
}
