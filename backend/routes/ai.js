import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { queryAll } from '../db/init.js';

export default function aiRoutes(db) {
  const router = Router();

  let client = null;
  if (process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'your-api-key-here') {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }

  function buildSystemPrompt() {
    const actifs = queryAll(db, 'SELECT * FROM actifs ORDER BY id');
    const alertes = queryAll(db, 'SELECT * FROM alertes WHERE resolved = 0 ORDER BY date DESC');
    const revenus = queryAll(db, 'SELECT mois, reel, budget FROM revenus_mensuels WHERE annee = 2024 ORDER BY id');

    const totalSurface = actifs.reduce((s, a) => s + a.surface, 0);
    const totalLoyers = actifs.reduce((s, a) => s + a.loyerAnnuel, 0);
    const totalBudget = actifs.reduce((s, a) => s + a.budget, 0);
    const tauxMoyen = actifs.length > 0
      ? (actifs.reduce((s, a) => s + a.tauxOccupation, 0) / actifs.length).toFixed(1)
      : 0;

    return `Tu es l'assistant IA de TAKER Intelligence, specialise dans l'analyse de portefeuilles immobiliers commerciaux.

PORTEFEUILLE GLOBAL :
- Nom : Koino Capital — Portefeuille Retail
- AUM : 1.42 milliards EUR
- Nombre d'actifs : ${actifs.length}
- Surface totale : ${totalSurface.toLocaleString()} m2
- Taux d'occupation moyen : ${tauxMoyen}%
- Loyers encaisses 2024 : ${(totalLoyers / 1_000_000).toFixed(1)}M EUR
- Budget 2024 : ${(totalBudget / 1_000_000).toFixed(1)}M EUR

DETAIL DES ACTIFS :
${actifs.map(a => `- ${a.nom} | ${a.ville} | ${a.surface.toLocaleString()} m2 | Occupation: ${a.tauxOccupation}% | Loyer: ${(a.loyerAnnuel / 1_000_000).toFixed(1)}M | Budget: ${(a.budget / 1_000_000).toFixed(1)}M | Rendement: ${a.rendement}% | Statut: ${a.statut}`).join('\n')}

REVENUS MENSUELS 2024 (en k EUR) :
${revenus.map(r => `- ${r.mois}: Reel ${r.reel}k / Budget ${r.budget}k`).join('\n')}

ALERTES EN COURS :
${alertes.length > 0 ? alertes.map(a => `- [${a.type.toUpperCase()}] ${a.message} (${a.date})`).join('\n') : 'Aucune alerte active'}

Reponds de maniere professionnelle, concise et orientee action. Utilise les donnees reelles du portefeuille dans tes analyses. Propose des recommandations concretes basees sur les chiffres.`;
  }

  router.post('/chat', async (req, res) => {
    const { messages } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array required' });
    }

    const userMessages = messages.map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.content,
    }));

    if (!client) {
      const lastMsg = userMessages[userMessages.length - 1].content.toLowerCase();
      let reply = "Je suis l'assistant TAKER Intelligence. Je connais en detail votre portefeuille de 15 centres commerciaux. Posez-moi vos questions sur la performance, les risques ou les actions a mener.\n\n*(Mode demo — configurez ANTHROPIC_API_KEY pour activer Claude)*";

      if (lastMsg.includes('performance') || lastMsg.includes('meilleur')) {
        const actifs = queryAll(db, 'SELECT nom, tauxOccupation, rendement FROM actifs ORDER BY tauxOccupation DESC LIMIT 3');
        reply = `**Top 3 actifs par occupation :**\n${actifs.map(a => `- **${a.nom}** : ${a.tauxOccupation}% occupation, rendement ${a.rendement}%`).join('\n')}\n\n*(Mode demo — donnees live depuis la base)*`;
      } else if (lastMsg.includes('risque') || lastMsg.includes('critique') || lastMsg.includes('alerte')) {
        const alertes = queryAll(db, "SELECT * FROM alertes WHERE resolved = 0 AND type = 'critique' ORDER BY date DESC");
        reply = `**Alertes critiques :**\n${alertes.map(a => `- ${a.message}`).join('\n') || 'Aucune alerte critique'}\n\n*(Mode demo — donnees live depuis la base)*`;
      }

      return res.json({ role: 'assistant', content: reply, mode: 'demo' });
    }

    const models = ['claude-sonnet-4-20250514', 'claude-haiku-4-5-20251001'];
    let lastError = null;

    for (const model of models) {
      try {
        const response = await client.messages.create({
          model,
          max_tokens: 1024,
          system: buildSystemPrompt(),
          messages: userMessages,
        });

        return res.json({
          role: 'assistant',
          content: response.content[0].text,
          mode: 'live',
        });
      } catch (err) {
        console.error(`Claude API error (${model}):`, err.message);
        lastError = err;
      }
    }

    res.status(500).json({ error: 'AI service error', details: lastError?.message });
  });

  return router;
}
