import {
  ALL_CATS,
  BUDGET_CATS,
  CURRENCIES,
  PAYMENT_METHODS,
  REF_DATE_STR,
  chargerBudgets,
  chargerDevise,
  chargerObjectifs,
  chargerTransactions,
  formaterMontant,
  obtenirAlertesBudget,
  obtenirDepensesMois,
  sauvegarderBudgets,
  sauvegarderObjectifs,
  sauvegarderTransactions
} from '../data/stockage';

const PAGES_DISPONIBLES = {
  '/': 'Tableau de Bord',
  '/transactions': 'Transactions',
  '/budgets': 'Budgets',
  '/objectifs': 'Objectifs d’Épargne',
  '/analytique': 'Statistiques & Analytique',
  '/ai': 'MY MONEY AI'
};

export const outils = [
  {
    type: 'function',
    function: {
      name: 'obtenir_resume_financier',
      description:
        'Obtient le résumé financier en direct : solde total, revenus et dépenses du mois en cours (Nov. 2026), épargne cumulée, budget restant, alertes et principales catégories de dépenses.',
      parameters: {
        type: 'object',
        properties: {},
        required: []
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'lister_transactions',
      description: 'Liste les transactions enregistrées dans MY MONEY avec filtres optionnels.',
      parameters: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            enum: ['income', 'expense', 'all'],
            description: 'Filtrer par type : income (revenu), expense (dépense) ou all'
          },
          category: {
            type: 'string',
            description: 'Catégorie à filtrer (ex: Alimentation, Logement, Transport...)'
          },
          limit: {
            type: 'number',
            description: 'Nombre maximum de transactions à retourner (par défaut 8)'
          }
        },
        required: []
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'obtenir_budgets',
      description: 'Retourne les limites budgétaires mensuelles, le montant dépensé ce mois-ci et le pourcentage utilisé par catégorie.',
      parameters: {
        type: 'object',
        properties: {},
        required: []
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'obtenir_objectifs',
      description: 'Retourne la liste des objectifs d’épargne avec le montant économisé, le montant cible et l’échéance.',
      parameters: {
        type: 'object',
        properties: {},
        required: []
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'naviguer_page',
      description: 'Propose un bouton de navigation vers une page spécifique de MY MONEY.',
      parameters: {
        type: 'object',
        properties: {
          route: {
            type: 'string',
            enum: ['/', '/transactions', '/budgets', '/objectifs', '/analytique', '/ai'],
            description: 'Chemin de la page cible'
          }
        },
        required: ['route']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'ajouter_transaction',
      description:
        'Ajoute une nouvelle transaction (dépense ou revenu) dans le localStorage. Nécessite la confirmation de l’utilisateur.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Titre de l’opération' },
          amount: { type: 'number', description: 'Montant positif dans la devise active ou EUR' },
          type: { type: 'string', enum: ['expense', 'income'], description: 'Type : expense ou income' },
          category: {
            type: 'string',
            enum: ALL_CATS,
            description: 'Catégorie de la transaction'
          },
          date: { type: 'string', description: 'Date au format YYYY-MM-DD' },
          payment: {
            type: 'string',
            enum: PAYMENT_METHODS,
            description: 'Moyen de paiement'
          },
          desc: { type: 'string', description: 'Description facultative' }
        },
        required: ['title', 'amount', 'type']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'supprimer_transaction',
      description: 'Supprime une transaction existante par son ID ou son titre exact. Nécessite confirmation.',
      parameters: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Identifiant de la transaction' },
          title: { type: 'string', description: 'Titre de la transaction à supprimer si ID inconnu' }
        },
        required: []
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'modifier_budget',
      description: 'Modifie la limite mensuelle d’une catégorie de budget. Nécessite confirmation.',
      parameters: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            enum: BUDGET_CATS,
            description: 'Catégorie budgétaire à modifier'
          },
          limit: {
            type: 'number',
            description: 'Nouvelle limite mensuelle dans la devise active'
          }
        },
        required: ['category', 'limit']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'creer_objectif',
      description: 'Crée un nouvel objectif d’épargne. Nécessite confirmation.',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Nom de l’objectif' },
          target: { type: 'number', description: 'Montant cible dans la devise active' },
          saved: { type: 'number', description: 'Montant déjà économisé (0 par défaut)' },
          date: { type: 'string', description: 'Date cible YYYY-MM-DD' }
        },
        required: ['name', 'target']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'ajouter_contribution_objectif',
      description: 'Ajoute une contribution à un objectif d’épargne existant. Nécessite confirmation.',
      parameters: {
        type: 'object',
        properties: {
          goalName: { type: 'string', description: 'Nom (ou partie du nom) de l’objectif' },
          amount: { type: 'number', description: 'Montant positif à ajouter dans la devise active' }
        },
        required: ['goalName', 'amount']
      }
    }
  }
];

export const outilsMeta = {
  ajouter_transaction: {
    confirm: true,
    decrireConfirmation: (args) => {
      const currency = chargerDevise();
      const labelType = args.type === 'income' ? 'Revenu' : 'Dépense';
      const cat = args.category || (args.type === 'income' ? 'Salaire & Revenus' : 'Alimentation');
      return `Ajouter un ${labelType.toLowerCase()} "${args.title}" de ${args.amount} ${CURRENCIES[currency].symbol} (${cat})`;
    }
  },
  supprimer_transaction: {
    confirm: true,
    decrireConfirmation: (args) =>
      `Supprimer la transaction ${args.title ? `"${args.title}"` : `#${args.id}`}`
  },
  modifier_budget: {
    confirm: true,
    decrireConfirmation: (args) => {
      const currency = chargerDevise();
      return `Fixer le budget "${args.category}" à ${args.limit} ${CURRENCIES[currency].symbol} / mois`;
    }
  },
  creer_objectif: {
    confirm: true,
    decrireConfirmation: (args) => {
      const currency = chargerDevise();
      return `Créer l’objectif "${args.name}" avec une cible de ${args.target} ${CURRENCIES[currency].symbol}`;
    }
  },
  ajouter_contribution_objectif: {
    confirm: true,
    decrireConfirmation: (args) => {
      const currency = chargerDevise();
      return `Ajouter ${args.amount} ${CURRENCIES[currency].symbol} à l’objectif "${args.goalName}"`;
    }
  }
};

function toEur(amountInActiveCurrency, currency) {
  const rate = CURRENCIES[currency]?.rate || 1;
  return Number((Number(amountInActiveCurrency) / rate).toFixed(2));
}

export function executerOutil(nom, args = {}) {
  const currency = chargerDevise();

  switch (nom) {
    case 'obtenir_resume_financier': {
      const txs = chargerTransactions();
      const budgets = chargerBudgets();
      const goals = chargerObjectifs();
      const monthSpend = obtenirDepensesMois(txs);
      const monthExp = Object.values(monthSpend).reduce((a, b) => a + b, 0);
      const monthInc = txs
        .filter((t) => t.date.startsWith('2026-11') && t.type === 'income')
        .reduce((s, t) => s + t.amount, 0);
      const totalBalance = txs.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
      const totalSavings = goals.reduce((s, g) => s + g.saved, 0);
      const budgetTotal = Object.values(budgets).reduce((a, b) => a + b, 0);
      const alerts = obtenirAlertesBudget(budgets, monthSpend, currency);
      const topCategories = Object.entries(monthSpend)
        .filter(([, v]) => v > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([cat, val]) => ({ categorie: cat, montant: formaterMontant(val, currency) }));

      return {
        devise: currency,
        soldeTotal: formaterMontant(totalBalance, currency),
        revenusMois: formaterMontant(monthInc, currency),
        depensesMois: formaterMontant(monthExp, currency),
        soldeMensuel: formaterMontant(monthInc - monthExp, currency, true),
        tauxEpargnePourcent: monthInc > 0 ? Math.max(0, Math.round(((monthInc - monthExp) / monthInc) * 100)) : 0,
        economiesCumulees: formaterMontant(totalSavings, currency),
        budgetAlloueMois: formaterMontant(budgetTotal, currency),
        budgetRestantMois: formaterMontant(budgetTotal - monthExp, currency),
        principalesDepensesMois: topCategories,
        alertes: alerts,
        lien: { label: 'Voir le Dashboard', url: '/' }
      };
    }

    case 'lister_transactions': {
      const txs = chargerTransactions();
      const typeFilter = args.type || 'all';
      const catFilter = args.category;
      const limit = Math.min(Math.max(Number(args.limit) || 8, 1), 25);

      const filtered = txs
        .filter((t) => (typeFilter === 'all' ? true : t.type === typeFilter))
        .filter((t) => (!catFilter ? true : t.category.toLowerCase() === catFilter.toLowerCase()))
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, limit)
        .map((t) => ({
          id: t.id,
          titre: t.title,
          categorie: t.category,
          date: t.date,
          type: t.type === 'income' ? 'Revenu' : 'Dépense',
          montant: formaterMontant(t.type === 'income' ? t.amount : -t.amount, currency, true),
          moyen: t.payment
        }));

      return {
        totalAffiche: filtered.length,
        transactions: filtered,
        lien: { label: 'Ouvrir Transactions', url: '/transactions' }
      };
    }

    case 'obtenir_budgets': {
      const txs = chargerTransactions();
      const budgets = chargerBudgets();
      const monthSpend = obtenirDepensesMois(txs);

      const details = BUDGET_CATS.map((cat) => {
        const limit = budgets[cat] || 0;
        const spent = monthSpend[cat] || 0;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
        return {
          categorie: cat,
          depense: formaterMontant(spent, currency),
          limite: formaterMontant(limit, currency),
          pourcentage: pct,
          statut: spent > limit ? 'dépassé' : pct >= 80 ? 'attention' : 'ok'
        };
      });

      return {
        budgets: details,
        lien: { label: 'Gérer les Budgets', url: '/budgets' }
      };
    }

    case 'obtenir_objectifs': {
      const goals = chargerObjectifs();
      return {
        objectifs: goals.map((g) => ({
          id: g.id,
          nom: g.name,
          economise: formaterMontant(g.saved, currency),
          cible: formaterMontant(g.target, currency),
          progressionPourcent: Math.min(100, Math.round((g.saved / g.target) * 100)),
          echeance: g.date
        })),
        lien: { label: 'Voir les Objectifs', url: '/objectifs' }
      };
    }

    case 'naviguer_page': {
      const route = PAGES_DISPONIBLES[args.route] ? args.route : '/';
      return {
        statut: 'ok',
        message: `Lien prêt vers ${PAGES_DISPONIBLES[route]}`,
        lien: { label: `Aller vers ${PAGES_DISPONIBLES[route]}`, url: route }
      };
    }

    case 'ajouter_transaction': {
      const amt = Number(args.amount);
      if (!args.title || Number.isNaN(amt) || amt <= 0) {
        return { statut: 'erreur', message: 'Titre ou montant invalide.' };
      }
      const type = args.type === 'income' ? 'income' : 'expense';
      const defaultCat = type === 'income' ? 'Salaire & Revenus' : 'Alimentation';
      const category = ALL_CATS.includes(args.category) ? args.category : defaultCat;
      const payment = PAYMENT_METHODS.includes(args.payment) ? args.payment : 'Carte Bancaire';
      const date = args.date || REF_DATE_STR;

      const txs = chargerTransactions();
      const nouvelle = {
        id: String(Date.now()),
        title: String(args.title).trim(),
        amount: toEur(amt, currency),
        category,
        date,
        type,
        payment,
        desc: args.desc ? String(args.desc).trim() : ''
      };
      sauvegarderTransactions([nouvelle, ...txs]);

      return {
        statut: 'succes',
        message: `Transaction "${nouvelle.title}" (${formaterMontant(nouvelle.amount, currency)}) enregistrée.`,
        lien: { label: 'Voir les Transactions', url: '/transactions' }
      };
    }

    case 'supprimer_transaction': {
      const txs = chargerTransactions();
      const target = txs.find(
        (t) =>
          (args.id && t.id === String(args.id)) ||
          (args.title && t.title.toLowerCase() === String(args.title).toLowerCase())
      );
      if (!target) {
        return { statut: 'erreur', message: 'Transaction introuvable.' };
      }
      sauvegarderTransactions(txs.filter((t) => t.id !== target.id));
      return {
        statut: 'succes',
        message: `Transaction "${target.title}" supprimée.`,
        lien: { label: 'Voir les Transactions', url: '/transactions' }
      };
    }

    case 'modifier_budget': {
      const limitNum = Number(args.limit);
      if (!BUDGET_CATS.includes(args.category) || Number.isNaN(limitNum) || limitNum < 0) {
        return { statut: 'erreur', message: 'Catégorie ou limite invalide.' };
      }
      const budgets = chargerBudgets();
      const eurLimit = toEur(limitNum, currency);
      sauvegarderBudgets({ ...budgets, [args.category]: eurLimit });
      return {
        statut: 'succes',
        message: `Budget ${args.category} mis à jour à ${formaterMontant(eurLimit, currency)}.`,
        lien: { label: 'Voir les Budgets', url: '/budgets' }
      };
    }

    case 'creer_objectif': {
      const targetNum = Number(args.target);
      const savedNum = Number(args.saved) || 0;
      if (!args.name || Number.isNaN(targetNum) || targetNum <= 0) {
        return { statut: 'erreur', message: 'Nom ou montant cible invalide.' };
      }
      const goals = chargerObjectifs();
      const nouvelObjectif = {
        id: String(Date.now()),
        name: String(args.name).trim(),
        target: toEur(targetNum, currency),
        saved: toEur(savedNum, currency),
        date: args.date || '2027-06-30',
        history: []
      };
      sauvegarderObjectifs([nouvelObjectif, ...goals]);
      return {
        statut: 'succes',
        message: `Objectif "${nouvelObjectif.name}" créé (${formaterMontant(nouvelObjectif.target, currency)}).`,
        lien: { label: 'Voir les Objectifs', url: '/objectifs' }
      };
    }

    case 'ajouter_contribution_objectif': {
      const amtNum = Number(args.amount);
      if (!args.goalName || Number.isNaN(amtNum) || amtNum <= 0) {
        return { statut: 'erreur', message: 'Nom d’objectif ou montant invalide.' };
      }
      const goals = chargerObjectifs();
      const query = String(args.goalName).toLowerCase().trim();
      const match = goals.find((g) => g.name.toLowerCase().includes(query));
      if (!match) {
        return { statut: 'erreur', message: `Aucun objectif trouvé pour "${args.goalName}".` };
      }
      const eurAdd = toEur(amtNum, currency);
      const today = new Date().toISOString().slice(0, 10);
      const updated = goals.map((g) =>
        g.id === match.id
          ? {
              ...g,
              saved: Number((g.saved + eurAdd).toFixed(2)),
              history: [...(g.history || []), { date: today, amount: eurAdd, note: 'Contribution via AI' }]
            }
          : g
      );
      sauvegarderObjectifs(updated);
      return {
        statut: 'succes',
        message: `Contribution de ${formaterMontant(eurAdd, currency)} ajoutée à "${match.name}".`,
        lien: { label: 'Voir les Objectifs', url: '/objectifs' }
      };
    }

    default:
      return { statut: 'erreur', message: `Outil inconnu : ${nom}` };
  }
}
