# Proposition d'integration des donnees — TAKER x Koino

## 1. Vos donnees aujourd'hui (ce qu'on imagine)

Une fonciere comme Koino manipule typiquement 4 sources de donnees :

### Source A — Fichier Excel "Suivi Portefeuille"
Un classeur partage, mis a jour manuellement par les asset managers.

| Centre | Ville | Surface (m2) | Occupation (%) | Loyer annuel | Budget | Rendement | Commentaire |
|--------|-------|--------------|----------------|--------------|--------|-----------|-------------|
| Centre Alpha | Lyon | 42 000 | 95,2% | 12 800 000 EUR | 13 200 000 EUR | 5,8% | RAS |
| Galerie Beta | Marseille | 35 000 | 88,1% | 9 200 000 EUR | 10 500 000 EUR | 5,1% | 2 cellules vacantes |

**Problemes** : formats inconsistants ("42 000" vs "42000" vs "42k"), devises parfois absentes, cellules vides, versions multiples.

### Source B — Export ERP / Property Management (Yardi, Alhambra, MRI, Altarea...)
Export CSV ou API structuree avec les baux et encaissements.

```csv
asset_id;asset_name;city;gla_sqm;occupancy_rate;annual_rent_eur;budget_eur;yield_pct;status
1;Centre Alpha - Lyon Part-Dieu;Lyon;42000;95.2;12800000;13200000;5.8;performing
2;Galerie Beta - Marseille Prado;Marseille;35000;88.1;9200000;10500000;5.1;underperforming
```

**Problemes** : noms de colonnes en anglais ou francais selon le module, separateur ";" ou ",", encodage ISO vs UTF-8.

### Source C — Reporting financier mensuel (PDF/Excel)
Tableau de bord mensuel avec les revenus reel vs budget, par mois.

| Mois | Reel (kEUR) | Budget (kEUR) |
|------|-------------|---------------|
| Janvier | 7 800 | 8 200 |
| Fevrier | 7 600 | 8 200 |

### Source D — Emails / Slack / notes
Alertes informelles : "Attention le taux a Lille a chute", "Le bail X arrive a echeance en mars".

---

## 2. Le format TAKER (ce qu'on attend)

TAKER normalise tout en **3 entites simples** :

### Entite 1 — Actifs (centres commerciaux)

```json
{
  "id": 1,
  "nom": "Centre Alpha — Lyon Part-Dieu",
  "ville": "Lyon",
  "surface": 42000,
  "tauxOccupation": 95.2,
  "loyerAnnuel": 12800000,
  "budget": 13200000,
  "rendement": 5.8,
  "statut": "performant"
}
```

| Champ | Type | Obligatoire | Regles |
|-------|------|-------------|--------|
| id | entier | oui | identifiant unique de l'actif |
| nom | texte | oui | nom libre, espaces normalises |
| ville | texte | oui | |
| surface | entier | oui | en m2, chiffre brut sans espaces |
| tauxOccupation | decimal | oui | entre 0 et 100 |
| loyerAnnuel | decimal | oui | en EUR, chiffre brut |
| budget | decimal | oui | en EUR, chiffre brut |
| rendement | decimal | non | en %, defaut 5.0 |
| statut | texte | non | "performant", "stable", "sous-performance", "critique" — calcule auto si absent |

### Entite 2 — Revenus mensuels

```json
{
  "mois": "Jan",
  "reel": 7800,
  "budget": 8200,
  "annee": 2024
}
```

### Entite 3 — Alertes

```json
{
  "type": "critique",
  "message": "Galerie Epsilon (Lille) : occupation a 78.3%"
}
```

Type = "critique" | "warning" | "info". Les alertes sont generees automatiquement par les workflows, mais peuvent aussi etre creees manuellement.

---

## 3. Comment on integre vos donnees

### Scenario 1 — Import Excel/CSV ponctuel (jour 1)

```
Fichier Excel Koino
       |
       v
   [Script ETL]        <-- On le fournit, tourne en local
   Lecture + Nettoyage
   - Supprime les EUR, les espaces dans les chiffres
   - Normalise les noms de colonnes
   - Valide chaque ligne
       |
       v
   POST /api/portfolio/upsert
       |
       v
   Dashboard a jour
```

Concretement, le client exporte son Excel en CSV et lance :
```bash
curl -X POST http://localhost:3001/api/webhook/upload-data \
  -H "Content-Type: application/json" \
  -d @donnees_koino.json
```

Le workflow n8n 3 (Sync & Fiabilisation) fait le meme travail avec en plus :
- Normalisation automatique des formats
- Rapport d'erreurs par email si des lignes sont rejetees
- Log d'audit de chaque import

### Scenario 2 — Connexion ERP automatique (phase 2)

```
ERP Koino (Yardi, Alhambra...)
       |
       | Export CSV planifie (cron) ou API REST
       v
   [Workflow n8n]
   Cron quotidien 6h
   - Appelle l'API de l'ERP ou lit le CSV depose sur SFTP
   - Mappe les colonnes ERP -> format TAKER
   - POST /api/portfolio/upsert
       |
       v
   Base TAKER a jour chaque matin
   Dashboard + IA = donnees fraiches
```

**Mapping ERP -> TAKER** (exemple Yardi) :

| Colonne ERP | Champ TAKER | Transformation |
|-------------|-------------|----------------|
| asset_name | nom | trim, normalise espaces |
| city | ville | aucune |
| gla_sqm | surface | parseInt |
| occupancy_rate | tauxOccupation | * 100 si decimal (0.95 -> 95) |
| annual_rent_eur | loyerAnnuel | parseFloat, retirer symboles |
| budget_eur | budget | parseFloat, retirer symboles |
| yield_pct | rendement | parseFloat |
| status | statut | mapping: "performing"->"performant", "underperforming"->"sous-performance" |

### Scenario 3 — Saisie directe (cas adhoc)

Pour des mises a jour ponctuelles (un bail signe, une cellule liberee), l'asset manager peut a terme mettre a jour depuis le dashboard ou envoyer un message a l'IA :

> "Mets a jour Lille, le taux d'occupation est passe a 81%"

L'IA appelle l'API en arriere-plan. (Fonctionnalite phase 2, le mecanisme API existe deja.)

---

## 4. Ce qu'on livre vs ce qu'on branche apres

| Composant | Livre avec le prototype | Branchement client |
|-----------|------------------------|--------------------|
| API d'import (POST /upsert, /webhook) | Pret | Le client envoie ses donnees |
| Workflow n8n fiabilisation | Pret, importable | Ajouter le noeud de lecture source (SFTP/API ERP) |
| Workflow n8n alertes | Pret | Fonctionne immediatement |
| Dashboard | Pret | Rien a changer, lit la base |
| IA contextuelle | Pret | Rien a changer, lit la base |
| Script ETL Excel -> JSON | A fournir | Adapte aux colonnes reelles du client |
| Connecteur ERP natif | Non inclus | Developpe en phase 2 selon l'ERP utilise |

---

## 5. Prochaine etape

**Ce dont on a besoin de Koino pour avancer :**

1. **Un fichier Excel/CSV anonymise** avec la structure reelle de leurs donnees (colonnes, formats, unites)
2. **Le nom de leur ERP** (Yardi ? Alhambra ? MRI ? SAP RE ? Autre ?)
3. **Le perimetre** : combien d'actifs, combien de baux, quelle granularite (centre, galerie, cellule ?)

Avec ca, on construit le mapping exact et on fait tourner leurs vraies donnees dans le prototype en moins d'une journee.
