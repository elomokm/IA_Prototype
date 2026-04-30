import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initDB, queryOne, saveDB } from './db/init.js';
import portfolioRoutes from './routes/portfolio.js';
import alertRoutes from './routes/alerts.js';
import aiRoutes from './routes/ai.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

const db = await initDB();

app.use('/api/portfolio', portfolioRoutes(db));
app.use('/api/alerts', alertRoutes(db));
app.use('/api/ai', aiRoutes(db));

// Webhook endpoint for n8n workflow 3
app.post('/api/webhook/upload-data', (req, res) => {
  const body = req.body;
  const items = Array.isArray(body) ? body : [body];

  let count = 0;
  for (const row of items) {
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
    ['webhook-upload', JSON.stringify({ count }), 'webhook']);

  saveDB();
  res.json({ success: true, updated: count });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`TAKER Backend running on http://localhost:${PORT}`);
  console.log(`Claude API: ${process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'your-api-key-here' ? 'configured' : 'demo mode'}`);
});
