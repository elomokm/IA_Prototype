import initSqlJs from 'sql.js';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, '..', 'taker.db');

let db = null;

export function saveDB() {
  if (db) {
    const data = db.export();
    writeFileSync(DB_PATH, Buffer.from(data));
  }
}

export async function initDB() {
  const SQL = await initSqlJs();

  if (existsSync(DB_PATH)) {
    const buffer = readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS actifs (
      id INTEGER PRIMARY KEY,
      nom TEXT NOT NULL,
      ville TEXT NOT NULL,
      surface INTEGER NOT NULL,
      tauxOccupation REAL NOT NULL,
      loyerAnnuel REAL NOT NULL,
      budget REAL NOT NULL,
      rendement REAL NOT NULL,
      statut TEXT NOT NULL,
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS revenus_mensuels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mois TEXT NOT NULL,
      reel REAL NOT NULL,
      budget REAL NOT NULL,
      annee INTEGER DEFAULT 2024,
      UNIQUE(mois, annee)
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS alertes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      message TEXT NOT NULL,
      date TEXT DEFAULT (date('now')),
      resolved INTEGER DEFAULT 0
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT DEFAULT (datetime('now')),
      action TEXT NOT NULL,
      details TEXT,
      source TEXT,
      status TEXT DEFAULT 'completed'
    )
  `);

  // Seed if empty
  const [{ values: [[count]] }] = db.exec('SELECT COUNT(*) FROM actifs');
  if (count === 0) {
    seed(db);
    saveDB();
  }

  return db;
}

// Helper: run SELECT and return array of objects
export function queryAll(db, sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

// Helper: run SELECT and return first row as object
export function queryOne(db, sql, params = []) {
  const rows = queryAll(db, sql, params);
  return rows[0] || null;
}

function seed(db) {
  const actifs = [
    [1, "Centre Alpha — Lyon Part-Dieu", "Lyon", 42000, 95.2, 12800000, 13200000, 5.8, "performant"],
    [2, "Galerie Beta — Marseille Prado", "Marseille", 35000, 88.1, 9200000, 10500000, 5.1, "sous-performance"],
    [3, "Centre Gamma — Toulouse Blagnac", "Toulouse", 28000, 96.5, 7800000, 7600000, 6.2, "performant"],
    [4, "Retail Park Delta — Bordeaux Lac", "Bordeaux", 31000, 92.0, 8500000, 8800000, 5.5, "stable"],
    [5, "Galerie Epsilon — Lille Grand'Place", "Lille", 22000, 78.3, 5100000, 6200000, 4.8, "critique"],
    [6, "Centre Zeta — Nantes Atlantis", "Nantes", 26000, 93.7, 7200000, 7100000, 5.9, "performant"],
    [7, "Centre Eta — Strasbourg Rivetoile", "Strasbourg", 24000, 91.0, 6800000, 7000000, 5.4, "stable"],
    [8, "Galerie Theta — Nice Etoile", "Nice", 19000, 94.8, 6500000, 6400000, 6.1, "performant"],
    [9, "Retail Park Iota — Montpellier Odysseum", "Montpellier", 33000, 89.5, 8100000, 8900000, 5.0, "sous-performance"],
    [10, "Centre Kappa — Rennes Alma", "Rennes", 21000, 97.1, 5900000, 5800000, 6.3, "performant"],
    [11, "Galerie Lambda — Grenoble Grand'Place", "Grenoble", 18000, 85.6, 4200000, 4800000, 4.9, "sous-performance"],
    [12, "Centre Mu — Dijon Toison d'Or", "Dijon", 25000, 93.2, 6700000, 6600000, 5.7, "performant"],
    [13, "Retail Park Nu — Clermont Jaude", "Clermont-Ferrand", 20000, 90.4, 4800000, 5000000, 5.3, "stable"],
    [14, "Centre Xi — Rouen Docks 76", "Rouen", 23000, 82.1, 4500000, 5400000, 4.6, "critique"],
    [15, "Galerie Omicron — Tours Sanitas", "Tours", 18000, 91.8, 4100000, 4200000, 5.6, "stable"],
  ];

  for (const a of actifs) {
    db.run('INSERT OR REPLACE INTO actifs (id, nom, ville, surface, tauxOccupation, loyerAnnuel, budget, rendement, statut) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', a);
  }

  const revenus = [
    ["Jan", 7800, 8200], ["Fev", 7600, 8200], ["Mar", 8100, 8200],
    ["Avr", 7900, 8200], ["Mai", 8300, 8200], ["Jun", 7500, 8200],
    ["Jul", 7200, 8200], ["Aou", 6900, 8200], ["Sep", 8400, 8200],
    ["Oct", 8600, 8200], ["Nov", 8100, 8200], ["Dec", 7800, 8200],
  ];

  for (const r of revenus) {
    db.run('INSERT OR REPLACE INTO revenus_mensuels (mois, reel, budget) VALUES (?, ?, ?)', r);
  }

  const alertes = [
    ["critique", "Galerie Epsilon (Lille) : taux d'occupation a 78.3% — sous le seuil critique de 80%", "2024-11-28"],
    ["critique", "Centre Xi (Rouen) : taux d'occupation a 82.1% — proche du seuil critique", "2024-11-25"],
    ["warning", "Galerie Lambda (Grenoble) : ecart budgetaire de -12.5% sur les loyers", "2024-11-20"],
    ["warning", "Galerie Beta (Marseille) : ecart budgetaire de -12.4% sur les loyers", "2024-11-18"],
    ["info", "Centre Kappa (Rennes) : meilleur taux d'occupation du portefeuille a 97.1%", "2024-11-15"],
  ];

  for (const a of alertes) {
    db.run('INSERT INTO alertes (type, message, date) VALUES (?, ?, ?)', a);
  }

  console.log('Database seeded: 15 actifs, 12 revenus, 5 alertes');
}
