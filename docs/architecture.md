# Architecture TAKER Intelligence

## Vue d'ensemble

```
+-------------------+                              +-------------------+
|   Dashboard       |----fetch (polling 15-30s)--->|   Backend Express |
|   React/Tailwind  |                              |   + SQLite        |
|   port 5173       |<---JSON-----------------------|   port 3001       |
+-------------------+                              +---------+---------+
                                                             |
+-------------------+                                        |
|   n8n Workflows   |----HTTP GET/POST------------------------+
|   (3 workflows)   |                                        |
+-------------------+                              +---------+---------+
                                                   |   Claude API      |
+-------------------+                              |   (Haiku/Sonnet)  |
|   Sources Koino   |----CSV/API/Webhook---------->|                   |
|   (Excel, ERP)    |                              +-------------------+
+-------------------+
```

## Flux de donnees

```
Excel/ERP Koino ---> Workflow n8n 3 (normalise) ---> POST /api/portfolio/upsert ---> SQLite
                                                                                       |
Dashboard <--- GET /api/portfolio (polling 30s) <--------------------------------------+
Dashboard <--- GET /api/alerts (polling 15s) <-----------------------------------------+
                                                                                       |
Workflow n8n 2 --- GET /api/portfolio/occupancy ---> check seuils ---> POST /api/alerts-+
                                                                                       |
Assistant IA <--- POST /api/ai/chat ---> lit SQLite ---> appelle Claude API             |
```

## Composants

### Backend (Express + SQLite)
- **Base de donnees** : 4 tables (actifs, revenus_mensuels, alertes, audit_log)
- **API REST** : 8 endpoints (portfolio, alerts, AI chat, webhook)
- **Proxy IA** : construit le system prompt avec donnees fraiches, appelle Claude

### Dashboard (React + Tailwind + Recharts)
- KPIs en temps reel depuis l'API (polling automatique)
- Graphiques revenus et occupation (donnees live)
- Tableau des actifs avec statut et ecarts
- Panel d'alertes (rafraichi toutes les 15s)
- Assistant IA connecte au backend

### Workflows n8n
1. **Rapport mensuel** : Cron -> Lecture data -> Calcul ecarts -> PDF -> Email
2. **Alerte vacance** : Cron quotidien -> Check seuils -> **POST /api/alerts** -> Slack/Email
3. **Sync donnees** : Webhook -> Normalisation -> **POST /api/portfolio/upsert** -> **POST /api/alerts/audit**

### Assistant IA (Claude API)
- System prompt dynamique injecte avec donnees live de la base
- Fallback modele : Sonnet 4 -> Haiku 4.5
- Mode demo si pas de cle API

## Stack technique
- Frontend : React 19 + Tailwind CSS v4 + Recharts + Lucide Icons
- Backend : Express 5 + sql.js (SQLite) + @anthropic-ai/sdk
- Workflows : n8n (fichiers JSON importables)
- IA : Anthropic Claude API
- Build : Vite
