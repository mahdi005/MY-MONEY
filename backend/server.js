import 'dotenv/config';
import express from 'express';

const app = express();
const PORT = 3001;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'openai/gpt-oss-120b';

app.use(express.json({ limit: '2mb' }));

app.use((err, _req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ erreur: 'Corps JSON invalide.' });
  }
  return next(err);
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/chat', async (req, res) => {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey === 'gsk_colle_ta_cle_ici') {
      return res.status(500).json({
        erreur: 'Clé GROQ_API_KEY manquante ou non configurée dans backend/.env.'
      });
    }

    const { messages, tools } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        erreur: 'Le champ "messages" est requis et doit être un tableau non vide.'
      });
    }

    const payload = {
      model: GROQ_MODEL,
      messages,
      temperature: 0.2,
      max_tokens: 1500,
      reasoning_effort: 'low'
    };

    if (Array.isArray(tools) && tools.length > 0) {
      payload.tools = tools;
      payload.tool_choice = 'auto';
    }

    const groqResponse = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    });

    const data = await groqResponse.json().catch(() => null);

    if (!groqResponse.ok) {
      const detail = data?.error?.message || `Erreur Groq HTTP ${groqResponse.status}`;
      return res.status(groqResponse.status).json({ erreur: detail });
    }

    const message = data?.choices?.[0]?.message;
    if (!message) {
      return res.status(502).json({
        erreur: 'Réponse invalide reçue depuis l’API Groq.'
      });
    }

    return res.json({ message });
  } catch (error) {
    console.error('Erreur /api/chat :', error);
    return res.status(500).json({
      erreur: error?.message || 'Erreur interne du serveur.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend prêt sur http://localhost:${PORT}`);
});
