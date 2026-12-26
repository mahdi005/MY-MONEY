import { NavLink, useNavigate } from 'react-router-dom';
import { useMoney } from '../context/useMoney';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard' },
  { to: '/transactions', label: 'Transactions' },
  { to: '/budgets', label: 'Budgets' },
  { to: '/objectifs', label: 'Objectifs' },
  { to: '/analytique', label: 'Analytique' },
  { to: '/ai', label: 'MY MONEY AI' }
];

export default function Header() {
  const navigate = useNavigate();
  const {
    currency,
    setCurrency,
    globalPeriod,
    setGlobalPeriod,
    globalSearch,
    setGlobalSearch,
    alertsOpen,
    setAlertsOpen,
    alerts,
    resetDemoData,
    openTxModal
  } = useMoney();

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#080A0F]/90 backdrop-blur-xl border-b border-[#D6B879]/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-3 text-left group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-[#11151D] border border-[#D6B879]/40 flex items-center justify-center group-hover:border-[#D6B879] transition-colors">
              <span className="font-luxury text-xl font-bold text-[#D6B879]">M</span>
            </div>
            <div>
              <div className="font-luxury text-xl sm:text-2xl font-semibold tracking-[0.18em] text-[#F5F5F2] leading-none">
                MY MONEY
              </div>
              <div className="text-[9px] tracking-[0.2em] text-[#D6B879] uppercase mt-1 hidden sm:block">
                Control Your Money. Design Your Future.
              </div>
            </div>
          </button>

          {/* Search */}
          <div className="hidden xl:flex items-center relative w-64">
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Rechercher opération, catégorie..."
              className="w-full bg-[#11151D] border border-white/10 rounded-full px-4 py-2 text-xs text-[#F5F5F2] placeholder-[#8C929D] focus:outline-none focus:border-[#D6B879]/60"
            />
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center bg-[#11151D] border border-white/10 rounded-xl px-2.5 py-1.5">
              <select
                value={globalPeriod}
                onChange={(e) => setGlobalPeriod(e.target.value)}
                className="bg-transparent text-xs text-[#F5F5F2] focus:outline-none cursor-pointer"
              >
                <option value="month" className="bg-[#11151D]">Ce mois (Nov.)</option>
                <option value="30d" className="bg-[#11151D]">30 derniers jours</option>
                <option value="3m" className="bg-[#11151D]">3 derniers mois</option>
                <option value="year" className="bg-[#11151D]">Cette année (2026)</option>
              </select>
            </div>

            <div className="flex items-center bg-[#11151D] border border-[#D6B879]/30 rounded-xl px-2.5 py-1.5">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-transparent text-xs font-mono-num text-[#F5F5F2] focus:outline-none cursor-pointer"
              >
                <option value="EUR" className="bg-[#11151D]">EUR (€)</option>
                <option value="USD" className="bg-[#11151D]">USD ($)</option>
                <option value="TND" className="bg-[#11151D]">TND (DT)</option>
                <option value="GBP" className="bg-[#11151D]">GBP (£)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setAlertsOpen((prev) => !prev)}
              className="p-2.5 rounded-xl bg-[#11151D] border border-white/10 hover:border-[#D6B879]/50 relative"
              title="Notifications"
            >
              <span className="text-xs font-mono-num text-[#D6B879]">{alerts.length}</span>
            </button>

            <button
              type="button"
              onClick={resetDemoData}
              className="hidden sm:inline-flex px-3 py-2 rounded-xl bg-[#11151D] border border-white/10 hover:border-[#D6B879]/40 text-xs text-[#8C929D] hover:text-[#F5F5F2]"
              title="Réinitialiser les données"
            >
              Reset Démo
            </button>
          </div>
        </div>

        {/* Navigation Strip */}
        <div className="border-t border-white/5 bg-[#0A0D14]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between overflow-x-auto">
            <nav className="flex items-center gap-1 py-2">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    isActive
                      ? 'px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap bg-[#D6B879]/15 text-[#D6B879] border border-[#D6B879]/40'
                      : 'px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap text-[#8C929D] hover:text-[#F5F5F2] border border-transparent'
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => openTxModal('expense')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl gold-btn text-xs shrink-0"
            >
              + Nouvelle opération
            </button>
          </div>
        </div>
      </header>

      {/* ALERTS DROPDOWN */}
      {alertsOpen && (
        <div className="fixed top-24 right-6 z-50 w-80 sm:w-96 luxury-card rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#D6B879]">
              Alertes Budgétaires &amp; Objectifs
            </span>
            <button
              type="button"
              onClick={() => setAlertsOpen(false)}
              className="text-xs text-[#8C929D] hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
            {alerts.length > 0 ? (
              alerts.map((alert, index) => (
                <div key={index} className="p-2.5 rounded-xl bg-[#080A0F] border border-white/5">
                  {alert}
                </div>
              ))
            ) : (
              <div className="text-[#8C929D] text-center py-2">Aucune alerte budgétaire.</div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
