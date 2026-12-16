// Nouveautés d'ERP, de la plus récente à la plus ancienne.
// Ajouter une entrée en haut à chaque mise en ligne importante : elle s'affiche une fois à chaque utilisateur.
export const CHANGELOG = [
  {
    v: '2026-12-16i', date: '16 décembre 2026', title: 'Fiche de suivi au format du GIE (canevas)',
    items: [
      "Rapports → Suivi GIE (canevas) : le tableau de suivi des productions et ventes (Produits, Quantité produite, Coût de la production, Ventes totales, Bénéfices) au format exact du canevas, avec le total.",
      "Bilan bimestriel : Ventes, Dépenses, Bénéfices, Salaire, Amortissement — rempli automatiquement à partir des données du logiciel.",
      "Fiche imprimable, enregistrable en PDF et partageable sur WhatsApp.",
    ],
  },
  {
    v: '2026-12-16h', date: '16 décembre 2026', title: 'Partager les documents sur WhatsApp',
    items: [
      "Résumé du mois, bilan de production, état du stock et état de production : bouton « Partager sur WhatsApp ».",
      "Sur téléphone, le document part en PDF directement dans WhatsApp. Sur ordinateur, les chiffres partent en message (et pour le PDF : Imprimer / PDF puis le joindre).",
      "Le partage WhatsApp s'ouvre aussi correctement sur ordinateur (WhatsApp Web), documents comme factures et reçus.",
    ],
  },
  {
    v: '2026-12-16g', date: '16 décembre 2026', title: 'Le Gardien : encore plus d\'alertes',
    items: [
      "Stock bas ou en rupture : prévenu dès qu'un article passe sous son minimum (et quand il n'en reste plus).",
      "Lots bientôt périmés (7 jours) ou déjà périmés encore en stock, à retirer de la vente.",
      "Factures clients impayées depuis plus de 30 jours.",
      "Actions qualité (non-conformités) dont l'échéance est dépassée.",
    ],
  },
  {
    v: '2026-12-16f', date: '16 décembre 2026', title: 'Le Gardien surveille les productions à perte',
    items: [
      "Le Gardien prévient désormais quand une production coûte plus cher à fabriquer que son prix de vente : vous perdez de l'argent à chaque unité.",
      "Rappel : Le Gardien tourne tout seul et surveille déjà annulations, remises, ventes à crédit, pertes et casses de stock, grosses sorties d'argent, soldes négatifs, suppressions et accès.",
    ],
  },
  {
    v: '2026-12-16e', date: '16 décembre 2026', title: 'Fiches imprimables dans Stock et Production',
    items: [
      "Stock & Articles → bouton « État du stock » : la liste valorisée (coût moyen + valeur totale) s'ouvre en document propre avec le logo, à imprimer ou enregistrer en PDF.",
      "Production → bouton « État / liste des productions » : toutes les productions terminées avec leurs coûts, à imprimer.",
    ],
  },
  {
    v: '2026-12-16d', date: '16 décembre 2026', title: 'Nouveau menu « Dépenses »',
    items: [
      "Un menu Dépenses à part, pour les dépenses générales de l'entreprise hors production : loyer, électricité, eau, gaz, transport, salaires, fournitures…",
      "Chaque dépense peut être payée depuis un compte (le compte est débité) et rattachée à un fournisseur. Les dépenses d'une production précise restent à saisir dans la production.",
    ],
  },
  {
    v: '2026-12-16c', date: '16 décembre 2026', title: 'Aperçu avant impression et affichage plus clair',
    items: [
      "Le Résumé simple et le Bilan de production par mois ont un bouton « Aperçu / Imprimer » : le document s'ouvre d'abord en grand, propre, avec le logo, avant d'imprimer ou d'enregistrer en PDF.",
      "Graphiques en courbes plus douces (ventes par jour, bénéfice par mois) et affichage général plus fluide.",
    ],
  },
  {
    v: '2026-12-16b', date: '16 décembre 2026', title: 'Rapports : un résumé simple du mois',
    items: [
      "Rapports → Résumé simple : en une page et en français clair — ce qui a été produit, vendu, dépensé et gagné, la valeur du stock, l'argent en caisse, qui vous doit et à qui vous devez.",
      "De grands chiffres avec une phrase chacun, sans mots compliqués ; les tableaux détaillés restent dans les autres onglets.",
    ],
  },
  {
    v: '2026-12-16a', date: '16 décembre 2026', title: 'Bilan de production par mois',
    items: [
      "Rapports → Production par mois : pour chaque mois, le nombre de productions, les quantités, l'argent utilisé (matières + dépenses), le chiffre d'affaires, le bénéfice et la rentabilité en %.",
      "Les rapports imprimés ou enregistrés en PDF portent maintenant l'en-tête de l'entreprise : logo, nom, coordonnées, titre du rapport et période.",
    ],
  },
  {
    v: '2026-11-30c', date: '30 novembre 2026', title: 'Échéances et rappels',
    items: [
      "Formalisation → Échéances : notez vos dates à ne pas rater (déclarations, IPRES, CSS, bail, assurance…), une fois ou chaque mois, trimestre ou année.",
      "Le tableau de bord vous prévient quelques jours avant ; « Fait » passe à la prochaine date.",
    ],
  },
  {
    v: '2026-11-30b', date: '30 novembre 2026', title: 'Cotisations IPRES / CSS : au choix',
    items: [
      "Le calcul des cotisations sur les salaires est maintenant une option, désactivée par défaut : rien n'est retenu sur la paie tant que vous ne l'activez pas (Formalisation → Charges sociales).",
    ],
  },
  {
    v: '2026-11-30a', date: '30 novembre 2026', title: '§ Nouveau menu Formalisation',
    items: [
      "Mes démarches : forme juridique (entreprise individuelle, GIE, SARL…), NINEA, RCCM, IPRES, CSS, compte bancaire, avec la progression en %.",
      "Charges sociales : cotisations IPRES et CSS calculées sur la paie des employés déclarés, montant à verser chaque mois et enregistrement du versement.",
      "Bulletin de paie imprimable avec les numéros IPRES / CSS (RH → Paie → Bulletin).",
      "Membres du GIE / groupement : liste des membres et encaissement des cotisations, apports et parts sociales.",
      "Bilan pour la banque : bilan du mois ou de l'année à imprimer ou enregistrer en PDF, avec votre logo, NINEA et RCCM.",
    ],
  },
  {
    v: '2026-11-18d', date: '18 novembre 2026', title: "🔒 Les vendeurs et le magasinier ne voient plus l'argent",
    items: [
      "Nouveau droit « Voir l'argent » dans Administration → Rôles & accès (soldes, chiffre d'affaires, bénéfices, coûts, valeur du stock).",
      "Vendeur : voit seulement ses propres ventes (« Mes ventes »), plus la caisse ni les encaissements de l'entreprise.",
      "Magasinier : voit les quantités, plus la valeur du stock ni les coûts ; les sorties vendeurs sont en quantités seulement.",
      "Leur tableau de bord montre des nombres de ventes et d'articles, sans montants.",
    ],
  },
  {
    v: '2026-11-18c', date: '18 novembre 2026', title: '🚚 Sorties vendeurs pour le magasinier',
    items: [
      "Stock → 🚚 Sorties vendeurs : le magasinier note ce qu'il donne à chaque vendeur le matin (sort du stock).",
      "Le soir, « Retour du soir » : ce qui est rapporté revient en stock, le reste est compté comme vendu. Raccourcis « Il a tout vendu », « Il a tout rapporté ».",
      "Nouveau : « Gardé pour demain » — ce que le vendeur garde repart automatiquement dans un nouveau dépôt.",
      "Le magasinier ne touche pas à l'argent : la somme due par le vendeur est encaissée ensuite par la caisse.",
    ],
  },
  {
    v: '2026-11-18b', date: '18 novembre 2026', title: '📊 Tableau de bord plus clair · 🔐 Rôles modifiables',
    items: [
      "Tableau de bord en sections : Ventes (aujourd'hui, 7 jours, ce mois, reste à encaisser), Stock, Production, À surveiller.",
      "Dernières ventes et « ce qui se vend le mieux » regroupé par jus et par format.",
      "Stock : tableau des jus par goût et par format, valeur à la vente, et valeur du stock détaillée (produits, matières, emballages…).",
      "Production du mois en litres, avec ce qui a été fabriqué.",
      "Administration → Rôles & accès : cochez ce que chaque rôle (vendeur, magasinier…) peut ouvrir, ou créez un nouveau rôle (ex. Livreur). Le changement s'applique tout de suite.",
    ],
  },
  {
    v: '2026-11-18a', date: '18 novembre 2026', title: '📜 Historique des ventes',
    items: [
      "Ventes → 📜 Historique des ventes : toutes les ventes jour par jour, avec l'heure, le client, le vendeur, les produits et ce qui reste à payer.",
      "Filtres : aujourd'hui, hier, 7 jours, ce mois ou dates au choix ; recherche par client, n° ou produit ; payées, pas encore payées, annulées ; par vendeur.",
      "Sur chaque vente : ✏️ Corriger, 💰 Encaisser, 🧾 Reçu, Détails (prix, paiements, bénéfice) et Annuler la vente (l'argent est rendu et le stock remis).",
      "Vente annulée par erreur : bouton « ↩️ Rétablir la vente » (le stock et l'argent reviennent comme avant).",
    ],
  },
  {
    v: '2026-11-17e', date: '17 novembre 2026', title: '✏️ Corriger une vente',
    items: [
      "Ventes → Documents : bouton « ✏️ Corriger » sur une vente déjà enregistrée (produit, quantité, prix, client, date, remise, argent reçu).",
      "À la caisse, juste après une vente : « ✏️ Corriger » à côté de « Imprimer le reçu ».",
      "Le stock, la caisse, ce que doit le client et le bénéfice se recalculent tout seuls ; le logiciel dit s'il faut rendre de l'argent ou en recevoir.",
      "Le Gardien signale chaque vente corrigée.",
    ],
  },
  {
    v: '2026-11-17d', date: '17 novembre 2026', title: "📅 Date d'encaissement",
    items: [
      "Caisse (vente rapide) : choisissez la date d'encaissement, par exemple pour enregistrer une vente d'hier.",
      "Ventes → Encaissements : bouton « 📅 Changer la date » sur chaque encaissement ; la trésorerie suit.",
      "Le Gardien vous prévient quand une date d'encaissement est changée ou qu'une vente est enregistrée à une date ancienne.",
    ],
  },
  {
    v: '2026-11-17c', date: '17 novembre 2026', title: '📊 Ventes et bénéfice par jus et par format',
    items: [
      'Rapports → Par produit & format : chiffre d\'affaires, bénéfice et marge de chaque jus ; cliquez sur un jus pour voir sachet, 25 cl et 1 L.',
      'Par format : pour un même litre de jus, quel format rapporte le plus.',
      'Jours de la semaine : le meilleur jour de vente.',
      'Produit, vendu et en stock : ce qui s\'écoule bien et ce qui reste.',
    ],
  },
  {
    v: '2026-11-17b', date: '17 novembre 2026', title: '⚠️ Production : le logiciel signale les oublis',
    items: [
      'Si vous produisez des sachets ou des bouteilles de jus sans sortir autant de sachets ou bouteilles vides du stock, un avertissement « Oubli ? » s\'affiche.',
      'Même chose si un ingrédient de la recette (bissap, sucre…) manque ou est très en dessous de ce qui est prévu.',
      'C\'est seulement un avertissement : vous pouvez enregistrer quand même, et les calculs de coût ne changent pas.',
    ],
  },
  {
    v: '2026-11-17a', date: '17 novembre 2026', title: '📝 La liste d\'achats se fait toute seule',
    items: [
      'Achats → 📝 À acheter : pour chaque matière et emballage, ce que vous utilisez par jour, combien de jours il reste et combien acheter (pour 1 semaine, 2 semaines ou 1 mois).',
      'Budget estimé au dernier prix d\'achat ; envoyez la liste sur WhatsApp à la personne qui va au marché.',
      'Au retour : « J\'ai acheté » ouvre l\'achat déjà rempli, il suffit de corriger les prix payés.',
      '🧮 Préparer une production : tapez combien de sachets / bouteilles vous voulez faire, le logiciel dit ce qui manque d\'après les recettes.',
      'La cloche prévient quand un article va manquer dans 5 jours ou moins.',
    ],
  },
  {
    v: '2026-11-16k', date: '16 novembre 2026', title: '⚡ Production : nombre ou litres, au choix',
    items: [
      'Pour chaque format, deux cases côte à côte : le nombre (sachets, bouteilles) et les litres. Tapez l\'un, l\'autre se calcule (ex. 30 L = 240 sachets, 5 L = 20 bouteilles de 25 cl).',
    ],
  },
  {
    v: '2026-11-16j', date: '16 novembre 2026', title: '⚡ Production : choisissez le jus, tapez le nombre par format',
    items: [
      'Production rapide : on choisit le jus (bissap, bouye…), puis on tape le nombre de sachets 12,5 cl, de bouteilles 25 cl et de bouteilles 1 L obtenus.',
      'Les litres, les matières, les emballages, le coût et la marge de chaque format se calculent tout seuls.',
      'Plusieurs jus le même jour : « + Ajouter un autre jus ».',
      'Les produits sont classés par jus (catégories Jus de bissap, Jus de bouye…) dans Stock & Articles.',
    ],
  },
  {
    v: '2026-11-16i', date: '16 novembre 2026', title: '⚡ Production : tapez juste le nombre de sachets ou de bouteilles',
    items: [
      'Dans Production rapide, tapez le nombre obtenu (ex. 240 sachets) : les litres, les matières, les emballages, le coût et la marge se remplissent tout seuls.',
      'Recettes des 5 jus créées pour les 3 formats, à partir des dernières productions enregistrées (Production → Recettes pour les ajuster).',
    ],
  },
  {
    v: '2026-11-16h', date: '16 novembre 2026', title: 'Affichage plus clair partout',
    items: [
      'Production : chaque production est une carte (date, jus, litres, coût, bénéfice prévu) avec ses formats en dessous — plus de colonnes écrasées.',
      'En haut de Production : ce qui a été produit sur la période, le coût et le bénéfice prévu.',
      'Tous les tableaux : les boutons ne sont plus coupés à droite, les dates et numéros restent sur une ligne, les noms ne sont plus écrasés.',
      'Lots et mouvements de stock plus compacts : le n° de lot et la personne sont affichés sous l\'article et la date.',
    ],
  },
  {
    v: '2026-11-16g', date: '16 novembre 2026', title: '✏️ Corriger une production',
    items: [
      'Production → Ordres de fabrication (ou Rentabilité) → ✏️ Modifier sur une production terminée.',
      'On peut corriger les litres, ajouter ou retirer un format, changer ce qui a été pris dans le magasin, les dépenses, la caisse et la date.',
      'Le stock, la caisse, le coût par sachet ou bouteille et le bénéfice (même des ventes déjà faites) sont recalculés automatiquement.',
      'Bouton « Supprimer cette production » si elle a été enregistrée par erreur.',
      'Sécurité : impossible de descendre en dessous de ce qui a déjà été vendu ; le Gardien signale chaque correction.',
    ],
  },
  {
    v: '2026-11-16f', date: '16 novembre 2026', title: 'Produits plus faciles à lire',
    items: [
      'Point de vente : les produits sont rangés par jus (bissap, bouye, gingembre…) avec un bouton par format — sachet, bouteille 25 cl, bouteille 1 L — le prix et le stock.',
      'Stock & Articles : des onglets par type (Produits finis, Matières premières, Emballages…) avec leur nombre.',
      'Produits finis : un résumé par jus en litres (tous formats confondus) et ce que le stock vaut à la vente.',
      'Chaque article affiche son état : En stock, Bientôt fini ou Épuisé.',
      'Nouveaux formats : bouteilles de 25 cl à 200 F pour chaque jus.',
    ],
  },
  {
    v: '2026-11-16e', date: '16 novembre 2026', title: '🛒 Historique des achats, modifiables',
    items: [
      'Chaque « Nouvel achat » a maintenant son numéro (ACH-2026-0001…) et apparaît dans Achats → 🛒 Achats payés et dans Stock → 🛒 Achats.',
      'Bouton ✏️ Modifier : corrigez une quantité, un prix, un article, la caisse ou la date — le stock et la caisse sont corrigés tout seuls.',
      'Bouton Annuler : les articles sortent du stock et l\'argent revient dans la caisse.',
      'Sécurité : ce qui a déjà été utilisé en production ne peut pas être retiré, et le Gardien signale chaque modification ou annulation.',
    ],
  },
  {
    v: '2026-11-16d', date: '16 novembre 2026', title: '⛨ Le Gardien surveille pour vous',
    items: [
      'Nouveau menu « Le Gardien » (administrateur et gérant) : chaque action sensible est notée avec le nom de la personne et l\'heure.',
      'Ventes : vente annulée, argent rendu, remise, prix plus bas que le tarif, vente à crédit, même vente saisie deux fois.',
      'Vendeurs : produits déclarés perdus, argent pas entièrement versé, dépôt non réglé après 2 jours.',
      'Stock et argent : pertes, inventaire où il manque, sorties de caisse, dépenses modifiées ou supprimées, compte dans le rouge, dates anciennes.',
      'Accès : nouvel utilisateur, rôle changé, mauvais mots de passe répétés, connexion la nuit.',
      'Le bouclier en haut de l\'écran affiche les nouvelles alertes ; cliquez « Recevoir les notifications » pour être prévenu sur l\'ordinateur ou le téléphone.',
    ],
  },
  {
    v: '2026-11-16c', date: '16 novembre 2026', title: 'Achats : stock et caisse ensemble',
    items: [
      'Nouveau bouton « 🛒 Nouvel achat » (Stock & Articles ou Achats) : marché, boutique, grossiste ou fournisseur, plusieurs articles en une fois.',
      'Chaque article entre dans le stock et le total sort de la caisse choisie (Caisse, Wave, Orange Money…).',
      'L\'Entrée stock a aussi une case « Payé via » pour retirer l\'argent de la caisse.',
      'Le résumé du jour affiche les achats de matières et emballages.',
    ],
  },
  {
    v: '2026-11-16b', date: '16 novembre 2026', title: 'Plus simple pour les achats et les articles',
    items: [
      'Bon de commande : le fournisseur n\'est plus obligatoire (achat au marché = « Fournisseur divers »).',
      'Nouveau fournisseur : tapez son nom directement dans la liste avec « + Nouveau fournisseur… ».',
      'Fiche article : seules les cases utiles s\'affichent selon le type (pas de prix de vente pour les matières, emballages et consommables).',
      'Mises à jour : un bandeau vous prévient quand une nouvelle version est disponible.',
    ],
  },
  {
    v: '2026-11-16', date: '16 novembre 2026', title: 'Commandes, vendeuses, étiquettes et plus',
    items: [
      'Commandes clients : acomptes, ce qu\'il faut produire, livraison en plusieurs fois.',
      'Vendeurs & dépôts : confier des jus le matin, retour et argent le soir.',
      'Dettes clients : qui doit combien, rappel WhatsApp, encaissement en un clic.',
      'Recettes : la production rapide se remplit toute seule.',
      'Étiquettes produits avec lot, dates et code-barres.',
      'Résumé du jour à envoyer sur WhatsApp, depuis le tableau de bord.',
      'Choix du lot vendu, application installable sur le téléphone.',
    ],
  },
];
