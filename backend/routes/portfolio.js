import { Router } from 'express';
import { queryAll, queryOne, saveDB } from '../db/init.js';

export default function portfolioRoutes(db) {
  const router = Router();

  router.get('/', (req, res) => {
    const actifs = queryAll(db, 'SELECT * FROM actifs ORDER BY id');
    const totalSurface = actifs.reduce((s, a) => s + a.surface, 0);
    const totalLoyers = actifs.reduce((s, a) => s + a.loyerAnnuel, 0);
    const totalBudget = actifs.reduce((s, a) => s + a.budget, 0);
    const tauxMoyen = actifs.length > 0
      ? +(actifs.reduce((s, a) => s + a.tauxOccupation, 0) / actifs.length).toFixed(1)
      : 0;

    res.json({
      portfolio: {
        name: "Koino Capital — Portefeuille Retail",
        aum: 1_420_000_000,
        totalSurface,
        nbActifs: actifs.length,
        tauxOccupationMoyen: tauxMoyen,
        loyersBudget2024: totalBudget,
        loyersEncaisses2024: totalLoyers,
      },
      actifs,
    });
  });

  router.get('/monthly-data', (req, res) => {
    const revenus = queryAll(db, 'SELECT mois, reel, budget FROM revenus_mensuels WHERE annee = 2024 ORDER BY id');
    res.json({ revenus });
  });

  router.get('/occupancy', (req, res) => {
    const actifs = queryAll(db, 'SELECT id, nom, ville, tauxOccupation, surface FROM actifs ORDER BY tauxOccupation ASC');
    res.json({ actifs });
  });

  router.post('/upsert', (req, res) => {
    const { actifs } = req.body;
    if (!Array.isArray(actifs)) {
      return res.status(400).json({ error: 'actifs must be an array' });
    }

    let count = 0;
    for (const row of actifs) {
      if (!row.id) {
        const r = queryOne(db, 'SELECT COALESCE(MAX(id), 0) + 1 as nextId FROM actifs');
        row.id = r.nextId;
      }
      row.rendement = row.rendement || 5.0;
      row.statut = row.statut || 'stable';
      db.run(`INSERT OR REPLACE INTO actifs (id, nom, ville, surface, tauxOccupation, loyerAnnuel, budget, rendement, statut, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
        [row.id, row.nom, row.ville, row.surface, row.tauxOccupation, row.loyerAnnuel, row.budget, row.rendement, row.statut]);
      count++;
    }

    db.run("INSERT INTO audit_log (action, details, source) VALUES (?, ?, ?)",
      ['upsert', JSON.stringify({ count, ids: actifs.map(a => a.id) }), 'api']);

    saveDB();
    res.json({ success: true, updated: count });
  });

  return router;
}
