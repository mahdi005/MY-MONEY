export const REGLES_INTENTIONS = [
  {
    id: 'consultation_solde',
    description: 'Consulter le solde total, les revenus ou les dépenses récentes',
    motsCles: ['solde', 'combien', 'revenu', 'dépense', 'depense', 'résumé', 'resume', 'bilan', 'argent'],
    outilSuggere: 'obtenir_resume_financier',
    lien: { label: 'Voir le Dashboard', url: '/' }
  },
  {
    id: 'gestion_transactions',
    description: 'Lister, ajouter ou supprimer une transaction',
    motsCles: ['transaction', 'opération', 'operation', 'ajouter', 'enregistrer', 'supprimer', 'achat', 'salaire', 'payer'],
    outilSuggere: 'lister_transactions',
    lien: { label: 'Voir les Transactions', url: '/transactions' }
  },
  {
    id: 'gestion_budgets',
    description: 'Vérifier les budgets mensuels, alertes ou modifier une limite',
    motsCles: ['budget', 'limite', 'plafond', 'dépassement', 'depassement', 'alerte', 'catégorie', 'categorie'],
    outilSuggere: 'obtenir_budgets',
    lien: { label: 'Gérer les Budgets', url: '/budgets' }
  },
  {
    id: 'objectifs_epargne',
    description: 'Consulter les objectifs d’épargne, contribuer ou en créer un nouveau',
    motsCles: ['objectif', 'épargne', 'epargne', 'économiser', 'economiser', 'contribution', 'cible', 'réserve', 'reserve'],
    outilSuggere: 'obtenir_objectifs',
    lien: { label: 'Voir les Objectifs', url: '/objectifs' }
  },
  {
    id: 'analyse_financiere',
    description: 'Obtenir des statistiques, taux d’épargne et recommandations',
    motsCles: ['analytique', 'analyse', 'statistique', 'taux', 'conseil', 'recommandation', 'diagnostic'],
    outilSuggere: 'obtenir_resume_financier',
    lien: { label: 'Ouvrir Analytique', url: '/analytique' }
  },
  {
    id: 'page_ai',
    description: 'Ouvrir la page dédiée MY MONEY AI',
    motsCles: ['page ia', 'my money ai', 'conseiller', 'assistant'],
    outilSuggere: 'naviguer_page',
    lien: { label: 'Ouvrir MY MONEY AI', url: '/ai' }
  }
];

function normaliser(texte) {
  return (texte || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function detecterIntention(message) {
  const norm = normaliser(message);
  if (!norm) return [];

  return REGLES_INTENTIONS.filter((regle) =>
    regle.motsCles.some((mot) => norm.includes(normaliser(mot)))
  );
}
