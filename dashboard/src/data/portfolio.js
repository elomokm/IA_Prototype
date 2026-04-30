export const portfolio = {
  name: "Koino Capital — Portefeuille Retail",
  aum: 1_420_000_000,
  totalSurface: 385_000,
  nbActifs: 15,
  tauxOccupationMoyen: 91.3,
  loyersBudget2024: 98_500_000,
  loyersEncaisses2024: 89_200_000,
};

export const actifs = [
  { id: 1, nom: "Centre Alpha — Lyon Part-Dieu", ville: "Lyon", surface: 42000, tauxOccupation: 95.2, loyerAnnuel: 12800000, budget: 13200000, rendement: 5.8, statut: "performant" },
  { id: 2, nom: "Galerie Beta — Marseille Prado", ville: "Marseille", surface: 35000, tauxOccupation: 88.1, loyerAnnuel: 9200000, budget: 10500000, rendement: 5.1, statut: "sous-performance" },
  { id: 3, nom: "Centre Gamma — Toulouse Blagnac", ville: "Toulouse", surface: 28000, tauxOccupation: 96.5, loyerAnnuel: 7800000, budget: 7600000, rendement: 6.2, statut: "performant" },
  { id: 4, nom: "Retail Park Delta — Bordeaux Lac", ville: "Bordeaux", surface: 31000, tauxOccupation: 92.0, loyerAnnuel: 8500000, budget: 8800000, rendement: 5.5, statut: "stable" },
  { id: 5, nom: "Galerie Epsilon — Lille Grand'Place", ville: "Lille", surface: 22000, tauxOccupation: 78.3, loyerAnnuel: 5100000, budget: 6200000, rendement: 4.8, statut: "critique" },
  { id: 6, nom: "Centre Zeta — Nantes Atlantis", ville: "Nantes", surface: 26000, tauxOccupation: 93.7, loyerAnnuel: 7200000, budget: 7100000, rendement: 5.9, statut: "performant" },
  { id: 7, nom: "Centre Eta — Strasbourg Rivetoile", ville: "Strasbourg", surface: 24000, tauxOccupation: 91.0, loyerAnnuel: 6800000, budget: 7000000, rendement: 5.4, statut: "stable" },
  { id: 8, nom: "Galerie Theta — Nice Etoile", ville: "Nice", surface: 19000, tauxOccupation: 94.8, loyerAnnuel: 6500000, budget: 6400000, rendement: 6.1, statut: "performant" },
  { id: 9, nom: "Retail Park Iota — Montpellier Odysseum", ville: "Montpellier", surface: 33000, tauxOccupation: 89.5, loyerAnnuel: 8100000, budget: 8900000, rendement: 5.0, statut: "sous-performance" },
  { id: 10, nom: "Centre Kappa — Rennes Alma", ville: "Rennes", surface: 21000, tauxOccupation: 97.1, loyerAnnuel: 5900000, budget: 5800000, rendement: 6.3, statut: "performant" },
  { id: 11, nom: "Galerie Lambda — Grenoble Grand'Place", ville: "Grenoble", surface: 18000, tauxOccupation: 85.6, loyerAnnuel: 4200000, budget: 4800000, rendement: 4.9, statut: "sous-performance" },
  { id: 12, nom: "Centre Mu — Dijon Toison d'Or", ville: "Dijon", surface: 25000, tauxOccupation: 93.2, loyerAnnuel: 6700000, budget: 6600000, rendement: 5.7, statut: "performant" },
  { id: 13, nom: "Retail Park Nu — Clermont Jaude", ville: "Clermont-Ferrand", surface: 20000, tauxOccupation: 90.4, loyerAnnuel: 4800000, budget: 5000000, rendement: 5.3, statut: "stable" },
  { id: 14, nom: "Centre Xi — Rouen Docks 76", ville: "Rouen", surface: 23000, tauxOccupation: 82.1, loyerAnnuel: 4500000, budget: 5400000, rendement: 4.6, statut: "critique" },
  { id: 15, nom: "Galerie Omicron — Tours Sanitas", ville: "Tours", surface: 18000, tauxOccupation: 91.8, loyerAnnuel: 4100000, budget: 4200000, rendement: 5.6, statut: "stable" },
];

export const revenusMensuels = [
  { mois: "Jan", reel: 7800, budget: 8200 },
  { mois: "Fev", reel: 7600, budget: 8200 },
  { mois: "Mar", reel: 8100, budget: 8200 },
  { mois: "Avr", reel: 7900, budget: 8200 },
  { mois: "Mai", reel: 8300, budget: 8200 },
  { mois: "Jun", reel: 7500, budget: 8200 },
  { mois: "Jul", reel: 7200, budget: 8200 },
  { mois: "Aou", reel: 6900, budget: 8200 },
  { mois: "Sep", reel: 8400, budget: 8200 },
  { mois: "Oct", reel: 8600, budget: 8200 },
  { mois: "Nov", reel: 8100, budget: 8200 },
  { mois: "Dec", reel: 7800, budget: 8200 },
];

export const alertes = [
  { id: 1, type: "critique", message: "Galerie Epsilon (Lille) : taux d'occupation a 78.3% — sous le seuil critique de 80%", date: "2024-11-28" },
  { id: 2, type: "critique", message: "Centre Xi (Rouen) : taux d'occupation a 82.1% — proche du seuil critique", date: "2024-11-25" },
  { id: 3, type: "warning", message: "Galerie Lambda (Grenoble) : ecart budgetaire de -12.5% sur les loyers", date: "2024-11-20" },
  { id: 4, type: "warning", message: "Galerie Beta (Marseille) : ecart budgetaire de -12.4% sur les loyers", date: "2024-11-18" },
  { id: 5, type: "info", message: "Centre Kappa (Rennes) : meilleur taux d'occupation du portefeuille a 97.1%", date: "2024-11-15" },
];
