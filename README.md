# TAKER Intelligence — Prototype operationnel pour Koino

Systeme integre de pilotage de portefeuille immobilier commercial : dashboard temps reel, workflows automatises et assistant IA, connectes a une base de donnees unique.

## Architecture

```
+-------------------+                              +-------------------+
|   Dashboard React |---fetch (polling 15-30s)---->|  Backend Express  |
|   Tailwind + KPIs |<-------JSON-----------------|  + SQLite         |
|   port 5173       |                              |  port 3001        |
+-------------------+                              +---------+---------+
                                                             |
+-------------------+                                        |
|   Workflows n8n   |----GET/POST (occupancy, alerts)--------+
|   (3 workflows)   |                                        |
+-------------------+                              +---------+---------+
                                                   |   Claude API      |
+-------------------+                              |   (assistant IA)  |
|   Sources donnees |----CSV/Webhook/API----------->|                   |
|   (Excel, ERP)    |                              +-------------------+
+-------------------+
```

## Reponse aux 3 besoins Koino

### 1. Automatisations
3 workflows n8n importables et fonctionnels : rapport mensuel automatique, alerte vacance locative avec injection en base, sync et fiabilisation des donnees avec audit.

### 2. Finance et gestion d'actifs
Dashboard avec KPIs live (AUM, occupation, loyers vs budget, rendements), graphiques et tableau des 15 actifs. Assistant IA capable d'analyser la performance et identifier les risques a partir des donnees reelles.

### 3. Circulation et fiabilite des donnees
Source unique (SQLite). Les workflows ecrivent en base, le dashboard lit la base, l'IA interroge la base. Un changement injecte par un workflow apparait dans le dashboard en moins de 30 secondes.

## Lancement

```bash
# Terminal 1 — Backend
cd backend && npm install && node server.js

# Terminal 2 — Dashboard
cd dashboard && npm install && npm run dev
```

Ouvrir http://localhost:5173

Pour activer l'assistant IA avec Claude, ajouter la cle dans `backend/.env` :
```
ANTHROPIC_API_KEY=votre-cle
```

## Scenario de demo end-to-end

1. **Ouvrir le dashboard** — les 15 actifs, KPIs et alertes s'affichent (donnees live depuis la base)

2. **Injecter des donnees modifiees** (simule un import ERP) :
```bash
curl -X POST http://localhost:3001/api/webhook/upload-data \
  -H "Content-Type: application/json" \
  -d '{"id":5,"nom":"Galerie Epsilon — Lille","ville":"Lille","surface":22000,"tauxOccupation":72.0,"loyerAnnuel":4800000,"budget":6200000,"rendement":4.5,"statut":"critique"}'
```

3. **Le dashboard se met a jour** — le taux d'occupation de Lille passe de 78.3% a 72%, les KPIs globaux changent

4. **Creer une alerte** (simule le workflow 2) :
```bash
curl -X POST http://localhost:3001/api/alerts \
  -H "Content-Type: application/json" \
  -d '{"type":"critique","message":"Galerie Epsilon (Lille) : occupation chutee a 72% — intervention urgente requise"}'
```

5. **L'alerte apparait dans le dashboard**, et l'assistant IA repond avec les donnees a jour quand on lui demande "Que se passe-t-il a Lille ?"

## Structure du repo

```
backend/                 Backend Express + SQLite
  server.js              Point d'entree, routes API
  db/init.js             Schema + seed des 15 actifs
  routes/                Portfolio, alertes, proxy IA
dashboard/               Frontend React 19
  src/components/        KPICard, Charts, Table, Alertes, Assistant IA
  src/hooks/             usePortfolio, useAlerts, useRevenus (polling)
workflows/               3 fichiers JSON importables dans n8n
docs/                    Architecture, integration donnees
pitch/                   Pitch narratif du projet
```

## Stack

| Couche | Technologie |
|--------|-------------|
| Frontend | React 19, Tailwind CSS v4, Recharts, Lucide |
| Backend | Express 5, sql.js (SQLite), Node.js |
| IA | Claude API (Anthropic) |
| Workflows | n8n (JSON exportable) |
| Build | Vite |

## Prochaine etape

Ce prototype est concu pour accueillir les vraies donnees Koino. Avec un export anonymise (Excel ou CSV) et le nom de l'ERP utilise, le branchement sur la realite du portefeuille se fait en moins d'une journee. Voir `docs/integration-donnees.md` pour le detail du plan d'integration.
