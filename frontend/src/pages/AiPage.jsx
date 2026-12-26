import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { executerAgent } from '../agent/agent';

const SUGGESTED_QUESTIONS = [
  'Analyse mes dépenses du mois et mon taux d’épargne',
  'Quelles catégories approchent ou dépassent mes budgets ?',
  'Comment accélérer mes objectifs d’épargne ?'
];

const INITIAL_MESSAGE = {
  id: 'init',
  role: 'assistant',
  content:
    'Bonjour. Posez-moi une question sur votre budget, votre épargne ou vos dépenses récentes : j’analyserai vos chiffres actuels en temps réel.'
};

export default function AiPage() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (streamRef.current) {
      streamRef.current.scrollTop = streamRef.current.scrollHeight;
    }
  }, [messages, pendingConfirm, loading]);

  const demanderConfirmation = (details) =>
    new Promise((resolve) => {
      setPendingConfirm({ ...details, resolve });
    });

  const repondreConfirmation = (accepted) => {
    if (!pendingConfirm) return;
    pendingConfirm.resolve(accepted);
    setPendingConfirm(null);
  };

  const askAI = async (question) => {
    const clean = question.trim();
    if (!clean || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: clean };
    const historique = messages.filter((m) => !m.isError);
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const resultat = await executerAgent({
        historique,
        messageUtilisateur: clean,
        onConfirmation: demanderConfirmation
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: resultat.texte,
          liens: resultat.liens || []
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          isError: true,
          content: err?.message || 'Erreur lors de la communication avec le backend AI.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    askAI(input);
  };

  return (
    <section className="tab-panel">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[68vh]">
        <div className="lg:col-span-4 luxury-card rounded-2xl p-6 space-y-5">
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#D6B879]">
              Intelligence Financière
            </span>
            <h2 className="font-luxury text-2xl font-semibold text-[#F5F5F2]">MY MONEY AI</h2>
          </div>
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-wider text-[#8C929D]">
              Questions suggérées
            </span>
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => askAI(q)}
                className="w-full text-left p-3 rounded-xl bg-[#080A0F]/80 border border-white/5 hover:border-[#D6B879]/40 text-xs text-[#F5F5F2] disabled:opacity-60"
              >
                « {q} »
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 luxury-card rounded-2xl flex flex-col overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 bg-[#080A0F]/50 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#F5F5F2]">
              Conseiller Financier Personnalisé
            </span>
            <span className="text-[10px] font-mono-num text-[#34D399]">● DONNÉES EN DIRECT</span>
          </div>

          <div ref={streamRef} className="flex-1 p-6 space-y-4 overflow-y-auto max-h-[480px]">
            {messages.map((m) =>
              m.role === 'user' ? (
                <div key={m.id} className="flex justify-end">
                  <div className="max-w-md p-3.5 rounded-2xl bg-[#D6B879]/15 border border-[#D6B879]/40 text-xs">
                    {m.content}
                  </div>
                </div>
              ) : (
                <div
                  key={m.id}
                  className={`p-4 rounded-2xl border text-xs leading-relaxed whitespace-pre-wrap space-y-2 ${
                    m.isError
                      ? 'bg-[#F87171]/10 border-[#F87171]/30 text-[#FCA5A5]'
                      : 'bg-[#080A0F]/90 border-white/10 text-[#F5F5F2]'
                  }`}
                >
                  <div>{m.content}</div>
                  {Array.isArray(m.liens) && m.liens.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {m.liens.map((lien) => (
                        <button
                          key={lien.url}
                          type="button"
                          onClick={() => navigate(lien.url)}
                          className="px-3 py-1.5 rounded-full bg-[#D6B879]/15 border border-[#D6B879]/45 text-[#D6B879] text-[11px] hover:bg-[#D6B879]/25"
                        >
                          {lien.label} →
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            )}

            {pendingConfirm && (
              <div className="p-4 rounded-2xl bg-[#D6B879]/10 border border-[#D6B879]/45 text-xs space-y-3">
                <div className="text-[10px] uppercase tracking-wider text-[#D6B879] font-semibold">
                  Confirmation requise
                </div>
                <div>{pendingConfirm.description}</div>
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => repondreConfirmation(false)}
                    className="px-3.5 py-1.5 rounded-xl bg-white/10 text-[#8C929D] hover:text-white"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={() => repondreConfirmation(true)}
                    className="px-4 py-1.5 rounded-xl gold-btn"
                  >
                    Confirmer
                  </button>
                </div>
              </div>
            )}

            {loading && !pendingConfirm && (
              <div className="p-4 rounded-2xl bg-[#080A0F]/90 border border-white/10 text-xs text-[#8C929D]">
                Analyse en cours...
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-white/10 bg-[#080A0F]/80 flex gap-3"
          >
            <input
              type="text"
              required
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder="Posez une question sur votre situation financière..."
              className="flex-1 bg-[#11151D] border border-white/10 rounded-xl px-4 py-3 text-xs text-[#F5F5F2] focus:outline-none focus:border-[#D6B879]"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-3 rounded-xl gold-btn text-xs disabled:opacity-60"
            >
              Analyser
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
