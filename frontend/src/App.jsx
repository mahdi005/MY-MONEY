import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Chatbot from './components/Chatbot';
import GoalModal from './components/GoalModal';
import Header from './components/Header';
import Toast from './components/Toast';
import TransactionModal from './components/TransactionModal';
import { MoneyProvider } from './context/MoneyContext';
import AiPage from './pages/AiPage';
import AnalyticsPage from './pages/AnalyticsPage';
import BudgetsPage from './pages/BudgetsPage';
import DashboardPage from './pages/DashboardPage';
import GoalsPage from './pages/GoalsPage';
import TransactionsPage from './pages/TransactionsPage';

export default function App() {
  return (
    <BrowserRouter>
      <MoneyProvider>
        <div className="min-h-screen flex flex-col">
          <Header />
          <Toast />
          <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-8">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/transactions" element={<TransactionsPage />} />
              <Route path="/budgets" element={<BudgetsPage />} />
              <Route path="/objectifs" element={<GoalsPage />} />
              <Route path="/analytique" element={<AnalyticsPage />} />
              <Route path="/ai" element={<AiPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <TransactionModal />
          <GoalModal />
          <Chatbot />
        </div>
      </MoneyProvider>
    </BrowserRouter>
  );
}
