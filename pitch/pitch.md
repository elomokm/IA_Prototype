# TAKER x Koino — Pitch Projet

## Le probleme

Une fonciere qui gere un portefeuille de 15 centres commerciaux fait face a un defi operationnel majeur :

- **3 jours/mois** passes a consolider manuellement les donnees de loyers, vacance et budget
- Des fichiers Excel disperses entre asset managers, property managers et direction financiere
- Des ecarts budgetaires detectes **trop tard** — parfois plusieurs semaines apres le fait
- Aucune vue consolidee en temps reel du portefeuille

Le cout : des decisions lentes, des revenus non optimises, et une equipe qui passe plus de temps a compiler des chiffres qu'a les analyser.

## La solution

Un systeme integre en 3 couches :

### 1. Dashboard temps reel
Un tableau de bord metier qui affiche les KPIs critiques du portefeuille :
- AUM (Assets Under Management) consolide
- Taux d'occupation par centre et par galerie
- Loyers encaisses vs budget previsionnel (mois par mois)
- Vacance locative avec alertes visuelles

### 2. Workflows automatises (n8n)
Trois automatisations operationnelles :
- **Rapport mensuel automatique** : collecte, calcul des ecarts, generation PDF, envoi par email
- **Alerte vacance locative** : notification immediate si le taux depasse un seuil critique (>10%)
- **Fiabilisation des donnees** : normalisation des entrees, injection en base, log d'audit

### 3. Assistant IA contextuel
Un assistant connecte a l'API Claude, nourri avec les donnees du portefeuille :
- Analyse de sous-performance d'un actif
- Identification des locaux a risque de depart
- Generation de resumes executifs a la demande

## Pourquoi ces choix

| Choix | Raison |
|---|---|
| Dashboard React + Tailwind | Rapide a deployer, rendu professionnel, facilement adaptable |
| n8n pour les workflows | Open-source, importable/exportable, le client peut tester lui-meme |
| Claude API pour l'IA | Meilleur raisonnement du marche, ideal pour l'analyse financiere |
| Donnees mockees realistes | Demontre la valeur sans acces aux donnees reelles du client |

## L'impact attendu

- Consolidation mensuelle : de **3 jours a 15 minutes**
- Detection d'ecarts : de **semaines a temps reel**
- Temps d'analyse : libere **80% du temps** des asset managers
- ROI : visible des le premier mois de deploiement

## La suite

Ce prototype est concu pour etre **scalable** :
- Connexion aux vraies sources de donnees (Yardi, SAP, Excel partages)
- Ajout de workflows specifiques au client
- Enrichissement de l'IA avec l'historique reel du portefeuille
- Deploiement sur l'infrastructure du client ou en SaaS
