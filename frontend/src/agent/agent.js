import { executerOutil, outils, outilsMeta } from './outils';
import { detecterIntention } from './regles';

const SYSTEM_PROMPT = `Tu es MY MONEY AI, le conseiller financier personnel de l'application MY MONEY.
Règles de comportement :
1. Réponds toujours en français, de manière claire, structurée, élégante et concise.
2. Utilise les outils disponibles pour consulter les chiffres réels de l'utilisateur avant de répondre à une question sur son solde, ses transactions, ses budgets ou ses objectifs d'épargne. N'invente jamais de montants.
3. Pour modifier les données (ajouter ou supprimer une transaction, modifier un budget, créer un objectif ou ajouter une contribution), appelle l'outil correspondant : l'application demandera automatiquement confirmation à l'utilisateur.
4. Si l'utilisateur veut ouvrir une section de l'application (Dashboard, Transactions, Budgets, Objectifs, Analytique, MY MONEY AI), utilise l'outil naviguer_page pour lui fournir un bouton de navigation direct.
5. Donne des recommandations pratiques et chiffrées basées sur la situation réelle de l'utilisateur.`;

const MAX_ITERATIONS = 6;

export async function appelerGroq(messages) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, tools: outils })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.erreur || `Erreur serveur (${response.status})`);
  }

  return data.message;
}

function ajouterLienUnique(liste, lien) {
  if (!lien || !lien.url || !lien.label) return;
  if (!liste.some((item) => item.url === lien.url)) {
    liste.push(lien);
  }
}

export async function executerAgent({ historique = [], messageUtilisateur, onConfirmation }) {
  const intentions = detecterIntention(messageUtilisateur);
  const liensCollectes = [];

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...historique
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: messageUtilisateur }
  ];

  for (let step = 0; step < MAX_ITERATIONS; step += 1) {
    const assistantMsg = await appelerGroq(messages);
    messages.push(assistantMsg);

    const toolCalls = assistantMsg?.tool_calls;
    if (!Array.isArray(toolCalls) || toolCalls.length === 0) {
      if (liensCollectes.length === 0 && intentions.length > 0 && intentions[0].lien) {
        ajouterLienUnique(liensCollectes, intentions[0].lien);
      }
      return {
        texte: assistantMsg?.content || 'Voici les informations demandées.',
        liens: liensCollectes
      };
    }

    for (const call of toolCalls) {
      const nom = call.function?.name;
      let args = {};
      try {
        args = call.function?.arguments ? JSON.parse(call.function.arguments) : {};
      } catch {
        args = {};
      }

      const meta = outilsMeta[nom];
      let resultat;

      if (meta?.confirm) {
        const description = meta.decrireConfirmation ? meta.decrireConfirmation(args) : `Exécuter ${nom}`;
        const confirme = onConfirmation
          ? await onConfirmation({ nom, args, description })
          : false;

        if (!confirme) {
          resultat = {
            statut: 'annule',
            message: 'Action annulée par l’utilisateur.'
          };
        } else {
          resultat = executerOutil(nom, args);
        }
      } else {
        resultat = executerOutil(nom, args);
      }

      if (resultat?.lien) {
        ajouterLienUnique(liensCollectes, resultat.lien);
      }
      if (Array.isArray(resultat?.liens)) {
        resultat.liens.forEach((l) => ajouterLienUnique(liensCollectes, l));
      }

      messages.push({
        role: 'tool',
        tool_call_id: call.id,
        name: nom,
        content: JSON.stringify(resultat)
      });
    }
  }

  return {
    texte: 'Le traitement a dépassé le nombre maximal d’étapes. Merci de reformuler votre demande.',
    liens: liensCollectes
  };
}
