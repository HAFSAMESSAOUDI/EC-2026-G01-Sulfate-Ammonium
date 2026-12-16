# CRYSTALOPT 360 V3 — Interface graphique

**Groupe 01 : REDDADI Oumnia et CHOUMAIS Hanae — FST Settat, cycle ingénieur PIC.**

Ce simulateur étudie l'évaporation-cristallisation du sulfate d'ammonium dans trois effets DTB : production, récupération du sel, énergie et granulométrie.

![Accueil de CRYSTALOPT 360](../docs/_static/gui-01-accueil.webp)

## Outil retenu et dépendances

- Python 3.10+ (bibliothèque standard, serveur HTTP et API JSON).
- HTML, CSS et JavaScript (interface, graphiques et visualisation 3D locale).
- Navigateur moderne ; aucune installation de bibliothèque Python externe. DWSIM n'est pas nécessaire pour exécuter le moteur Python ; il sert à reproduire et comparer les simulations.

Ce choix évite les dépendances supplémentaires, sépare l'interface du moteur scientifique et permet un lancement local simple.

**[Code source complet](CRYSTALOPT-360/) · [Télécharger le ZIP V3](CRYSTALOPT-360-V3.zip) · [Guide détaillé](CRYSTALOPT-360/README.md) · [Dépendances](CRYSTALOPT-360/requirements.txt)**

| Chemin | Rôle |
|---|---|
| `CRYSTALOPT-360/app.py` | Serveur local et API de calcul |
| `CRYSTALOPT-360/engine/model.py` | Bilans stationnaires, solubilité, distribution MSMPR |
| `CRYSTALOPT-360/engine/optimization.py` | Sensibilité et recherche discrète multicritère |
| `CRYSTALOPT-360/static/` | Interface, styles, graphiques, jumeau 3D et comparaison |
| `CRYSTALOPT-360/tests/` | Tests numériques et API |

## Installation et lancement

Depuis la racine du dépôt cloné :

```powershell
cd GUI/CRYSTALOPT-360
python -m unittest discover -s tests -v
python app.py
```

Avec l'archive ZIP, extraire et ouvrir directement le dossier CRYSTALOPT-360 dans VS Code, puis exécuter les deux commandes Python. Le navigateur s'ouvre sur l'adresse locale `http://127.0.0.1:8501`. Si le port est occupé : `python app.py --port 8502`. Sous Windows, `LANCER.bat` est aussi disponible. Arrêt : Ctrl+C dans le terminal.

## Entrées, unités et plages de saisie

Les bornes ci-dessous sont les limites de saisie de la GUI V3, et non un domaine industriel expérimental validé.

| Paramètre | Unité | Bornes de la GUI | S3 nominal |
|---|---|---:|---:|
| Débit frais | kg/h | 1 000–50 000 | 10 000 |
| Titre massique en sulfate | % | 5–60 | 40 |
| Température alimentation | °C | 0–95 | 25 |
| Débit vapeur fraîche | kg/h | 100–15 000 | 2 236 |
| Température vapeur fraîche | °C | 100–150 | 120 |
| Températures des DTB | °C | 20–100, strictement décroissantes | 90 / 65 / 40 |
| Part d'alimentation par effet | % | 0,01–100 ; somme = 100 | 44 / 28 / 28 |
| Cibles de préchauffage | °C | 0–100 ; si récupération activée | 67 / 42 / 39 |
| Récupération des condensats | oui/non | interrupteur | oui |
| Croissance G | mm/h | 0,01–2 | 0,32 |
| Temps de séjour τ | h | 0,1–10 (optimiseur : 0,5–4) | 2,382858 |
| D50 cible | mm | 0,1–10 (formulaire optimisation : 0,1–8) | 2,80 |
| Rendement minimal | % | 0–100 | 75,61 |
| BPE | K | 0–30 | 10 |
| Efficacité thermique | % | 10–100 | 96 |
| Cp solution | kJ/(kg·K) | 1–6 | 3,1 |
| Cp eau | kJ/(kg·K) | 3–5 | 4,18 |
| Pincement minimal | K | 1–40 | 10 |

Le moteur convertit les pourcentages en fractions (40 % = 0,40), impose une alimentation et une vapeur positives, une température vapeur calculée entre 1 et 100 °C pour Antoine et un domaine de solubilité entre 20 et 100 °C. Le préchauffage réel est limité par la chaleur disponible et le pincement ; une cible n'est pas nécessairement atteinte. Les cas sans cristallisation, à eau résiduelle non positive ou à chauffage insuffisant sont rejetés. Vérifier aussi la saturation initiale : le formulaire ne garantit pas une solution liquide homogène.

## Interprétation des sorties

| Indicateur | Lecture |
|---|---|
| Cristaux secs (kg/h) | Somme des cristaux des trois DTB ; production de sel sec équivalent |
| Rendement (%) | 100 × cristaux secs / débit de sel frais |
| Énergie spécifique (kWh/t) | Chaleur latente brute de vapeur externe / production en t/h ; à minimiser, hors pompes, chaudière et autres auxiliaires |
| Économie vapeur (kg/kg) | Eau évaporée / vapeur fraîche ; à augmenter |
| Chaleur récupérée (kW) | Chaleur sensible des condensats déjà intégrée au préchauffage |
| D10, D50, D90 (mm) | Tailles au-dessous desquelles se trouvent 10, 50 et 90 % de la masse ; estimations MSMPR |
| Fraction cible (%) | Fraction massique entre 0,8 et 1,2 fois la taille cible |
| Résidus matière, sel, énergie | Contrôle numérique en kg/h et kW ; un résidu nul ne valide pas physiquement le modèle |

Le jumeau 3D représente les équipements et flux du scénario actif. Survoler ou sélectionner un équipement pour lire les valeurs ; l'animation n'est pas une simulation CFD.

## Démonstration reproductible : S0 vers S3

1. Lancer l'application et sélectionner S0 dans **Simulation**. Vérifier 10 000 kg/h de solution à 25 °C, 40 % de sel ; vapeur 2 300 kg/h à 120 °C, DTB 90/65/40 °C, partage égal, sans récupération, G = 0,32 mm/h et τ = 2 h.
2. Sélectionner S1 pour activer la récupération thermique et les nouvelles conditions. Examiner **Jumeau 3D** et **Bilan énergétique**.
3. Dans **Granulométrie**, comparer S0 à S2 : la taille médiane passe de 2,35 à 2,80 mm avec τ ajusté à 2,382858 h, sans modifier les bilans thermiques.
4. Sélectionner S3 (cas nominal calculé au démarrage). Dans le formulaire, vérifier les conditions de la colonne S3 ci-dessus. La recherche nominale teste 3 907 candidats dont 1 010 faisables, sous rendement ≥ 75,61 % et purge ≥ 10 % du débit frais. La solution est le minimum énergétique du domaine discret exploré ; une nouvelle recherche autour d'autres entrées peut donner un résultat différent.
5. Relever les indicateurs et exporter le CSV dans **Synthèse & export**. Les résultats nominaux attendus sont :

| Indicateur | S0 | S1 | S2 | S3 |
|---|---:|---:|---:|---:|
| Cristaux secs (kg/h) | 3 024,26 | 3 267,93 | 3 024,26 | 3 489,87 |
| Rendement (%) | 75,61 | 81,70 | 75,61 | 87,25 |
| Énergie spécifique (kWh/t) | 468,52 | 405,31 | 468,52 | 394,71 |
| D50 indicatif (mm) | 2,35 | 2,35 | 2,80 | 2,80 |

Pour S3, la vapeur fraîche est de 2 236 kg/h, l'eau évaporée 5 371,76 kg/h, la purge 1 138,37 kg/h et la chaleur récupérée 233,88 kW. Par rapport à S0, la récupération augmente de 11,64 points et l'énergie spécifique diminue d'environ 15,75 %.

## Comparaison avec DWSIM

L'onglet **Validation DWSIM** distingue la comparaison à Koresawa et al. (2004), les références préchargées S0/S1 et la saisie des résultats réellement exécutés. La V3 ne lance pas DWSIM et n'importe pas automatiquement le recalcul S3 postérieur à sa livraison.

Le [fichier S3 recalculé](../DWSIM/Sulfate_3_Effets_S3_Recalcule.dwxmz) (DWSIM 10.3.0, 16 décembre 2026) et le [CSV de comparaison](../Resultats/comparaison.csv) sont disponibles. Pour S3, sélectionner le cas dans le formulaire de saisie et renseigner la provenance, les valeurs de production, de vapeur évaporée et de purge ; rendement et énergie se déduisent des bilans nominaux. Exporter les observations pour conserver leur provenance. Les 27 écarts de débits S0/S1/S3 restent sous 0,001 kg/h. Il s'agit d'une concordance numérique entre deux implémentations partageant les mêmes hypothèses, non d'une validation industrielle indépendante.

## Limites scientifiques

La solubilité est interpolée ; Cp et BPE sont constants ; la vapeur est assimilée à de l'eau pure. Le D50 est un résultat théorique MSMPR non calibré. Le temps de séjour est ajustable mais le dimensionnement, la nucléation, l'agglomération, la rupture et la classification réelle ne sont pas validés. L'optimisation ne prouve pas un optimum global continu. Les valeurs du groupe sont des résultats de simulation, non les mesures de l'article.

## Captures et documentation

Consulter le [guide Sphinx illustré](../docs/06_gui.rst) et les [résultats comparatifs](../docs/07_resultats.rst). Les captures de la V3 sont conservées dans `docs/_static/` : [accueil](../docs/_static/gui-01-accueil.webp), [vue d'ensemble](../docs/_static/gui-02-vue-ensemble.webp), [jumeau 3D](../docs/_static/gui-03-jumeau-3d.webp), [simulation S0](../docs/_static/gui-04-simulation.webp), [granulométrie S0](../docs/_static/gui-05-granulometrie.webp), [comparaison scientifique](../docs/_static/gui-06-comparaison.webp).

## Hébergement

L'application fonctionne localement. Aucun lien public n'est annoncé avant un déploiement Python fonctionnel et testé. GitHub Pages sert uniquement la documentation Sphinx. Le [guide de déploiement](CRYSTALOPT-360/DEPLOIEMENT.md) décrit les options d'hébergement.

