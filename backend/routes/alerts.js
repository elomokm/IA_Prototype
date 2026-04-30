import { Router } from 'express';
import { queryAll, saveDB } from '../db/init.js';

export default function alertRoutes(db) {
  const router = Router();

  router.get('/', (req, res) => {
    const alertes = queryAll(db, 'SELECT * FROM alertes WHERE resolved = 0 ORDER BY date DESC, id DESC');
    res.json({ alertes });
  });

  router.post('/', (req, res) => {
    const { type, message } = req.body;
    if (!type || !message) {
      return res.status(400).json({ error: 'type and message required' });
    }
    const validTypes = ['critique', 'warning', 'info'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: `type must be one of: ${validTypes.join(', ')}` });
    }

    db.run('INSERT INTO alertes (type, message) VALUES (?, ?)', [type, message]);
    saveDB();

    // Get the last inserted id
    const row = queryAll(db, 'SELECT last_insert_rowid() as id');
    res.json({ success: true, id: row[0]?.id });
  });

  router.post('/audit', (req, res) => {
    const { action, details, source, status } = req.body;
    if (!action) {
      return res.status(400).json({ error: 'action required' });
    }

    db.run('INSERT INTO audit_log (action, details, source, status) VALUES (?, ?, ?, ?)',
      [action, JSON.stringify(details) || null, source || 'n8n', status || 'completed']);
    saveDB();

    const row = queryAll(db, 'SELECT last_insert_rowid() as id');
    res.json({ success: true, id: row[0]?.id });
  });

  return router;
}
