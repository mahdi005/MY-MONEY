import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { executerAgent } from '../agent/agent';
import './Chatbot.css';

const WELCOME_MSG = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Bonjour. Je suis MY MONEY AI. Posez-moi une question sur votre solde, vos budgets, vos objectifs ou demandez-moi d’ajouter une opération.'
};

const QUICK_PROMPTS = [
  'Quel est mon solde ?',
  'État de mes budgets',
  'Mes objectifs d’épargne',
  'Dernières transactions'
];

export default function Chatbot() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState(null);

  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, pendingConfirm, loading, open]);

  const demanderConfirmation = (details) =>
    new Promise((resolve) => {
      setPendingConfirm({
        ...details,
        resolve
      });
    });

  const repondreConfirmation = (accepted) => {
    if (!pendingConfirm) return;
    pendingConfirm.resolve(accepted);
    setPendingConfirm(null);
  };

  const envoyerMessage = async (texteBrut) => {
    const texte = texteBrut.trim();
    if (!texte || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: texte };
    const historique = messages.filter((m) => !m.isError);
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const resultat = await executerAgent({
        historique,
        messageUtilisateur: texte,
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
          content: err?.message || 'Impossible de joindre MY MONEY AI.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    envoyerMessage(input);
  };

  const resetChat = () => {
    if (pendingConfirm) {
      pendingConfirm.resolve(false);
      setPendingConfirm(null);
    }
    setMessages([WELCOME_MSG]);
  };

  return (
    <>
      {open && (
        <div className="chatbot-window" role="dialog" aria-label="Assistant MY MONEY AI">
          <div className="chatbot-header">
            <div>
              <div className="chatbot-title">MY MONEY AI</div>
              <div className="chatbot-subtitle">● ASSISTANT EN DIRECT</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetChat}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[#8C929D] hover:text-[#F5F5F2]"
                title="Nouvelle conversation"
              >
                Effacer
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xs px-2 py-1 text-[#8C929D] hover:text-white"
                aria-label="Fermer le chatbot"
              >
                ✕
              </button>
            </div>
          </div>

          <div ref={listRef} className="chatbot-messages">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`chatbot-msg ${m.isError ? 'error' : m.role}`}
              >
                <div>{m.content}</div>
                {Array.isArray(m.liens) && m.liens.length > 0 && (
                  <div className="chatbot-links">
                    {m.liens.map((lien) => (
                      <button
                        key={lien.url}
                        type="button"
                        onClick={() => navigate(lien.url)}
                        className="chatbot-link-btn"
                      >
                        {lien.label} →
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {pendingConfirm && (
              <div className="chatbot-confirm-box">
                <div className="text-[10px] uppercase tracking-wider text-[#D6B879] font-semibold">
                  Confirmation requise
                </div>
                <div>{pendingConfirm.description}</div>
                <div className="chatbot-confirm-actions">
                  <button
                    type="button"
                    onClick={() => repondreConfirmation(false)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 text-[#8C929D] hover:text-white text-xs"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={() => repondreConfirmation(true)}
                    className="px-3.5 py-1.5 rounded-lg gold-btn text-xs"
                  >
                    Confirmer
                  </button>
                </div>
              </div>
            )}

            {loading && !pendingConfirm && (
              <div className="chatbot-msg assistant text-[#8C929D]">
                Analyse en cours...
              </div>
            )}
          </div>

          <div className="chatbot-quick">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => envoyerMessage(q)}
                disabled={loading}
                className="chatbot-chip"
              >
                {q}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="chatbot-form">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez votre question..."
              disabled={loading}
              className="chatbot-input"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-xl gold-btn text-xs shrink-0 disabled:opacity-60"
            >
              Envoyer
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="chatbot-fab"
        aria-label="Ouvrir l’assistant MY MONEY AI"
      >
        <span>◆</span>
        <span>{open ? 'Fermer AI' : 'MY MONEY AI'}</span>
      </button>
    </>
  );
}
