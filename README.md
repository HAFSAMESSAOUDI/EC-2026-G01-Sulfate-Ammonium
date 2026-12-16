# Groupe 01 — Évaporation et Cristallisation 2026

**Conception et optimisation d’une unité d’évaporation-cristallisation du sulfate d’ammonium : rendement, énergie et granulométrie des cristaux.**

**Étudiants :** REDDADI Oumnia ; CHOUMAIS Hanae  
**Encadrement et propriétaire :** [HAFSAMESSAOUDI](https://github.com/HAFSAMESSAOUDI)

> CRYSTALOPT 360 compare 27 débits nominaux de S0, S1 et S3 aux sorties DWSIM. S2 reste un scénario Python. Le D50 est une estimation MSMPR sans validation expérimentale.

[Documentation Sphinx](https://HAFSAMESSAOUDI.github.io/EC-2026-G01-Sulfate-Ammonium/) · [Catalogue du module](https://github.com/HAFSAMESSAOUDI/Evaporation-Cristallisation-2026)

[Télécharger le simulateur local](GUI/CRYSTALOPT-360-V3.zip) · [Consulter les résultats](Resultats/README.md)

## Objectif

Étudier le procédé attribué, établir les bilans de matière et d'énergie, justifier les modèles thermodynamiques et comparer les simulations DWSIM et Python. Développer une interface graphique et analyser les possibilités d'optimisation.

## Organisation

| Dossier | Contenu attendu |
| --- | --- |
| `DWSIM/` | Flowsheet natif, données d'entrée et version DWSIM |
| `Python/` | Modèles, calculs, dépendances et instructions d'exécution |
| `GUI/` | Sources de l'interface et guide de lancement |
| `Resultats/` | Données CSV, graphiques, scénarios et comparaison |
| `docs/` | Documentation scientifique Sphinx en français |
| `Presentation/` | Présentation finale : 15 diapositives maximum |

## Installation et utilisation

**DWSIM** — Consulter les [versions et fichiers](DWSIM/README.md). Pour S3, utiliser la [sauvegarde recalculée](DWSIM/Sulfate_3_Effets_S3_Recalcule.dwxmz).

**Python et GUI** — Depuis la racine, lancer `python GUI/CRYSTALOPT-360/app.py` avec Python 3.10 ou ultérieur. Le serveur local de la bibliothèque standard permet de partager le moteur de calcul entre les vues sans dépendance externe. [Guide GUI](GUI/README.md) · [Calculs Python](Python/README.md)

**Accès** — GitHub Pages publie le rapport. L’application se lance localement sur [127.0.0.1:8501](http://127.0.0.1:8501/).

## Documentation Sphinx

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r docs/requirements.txt
.\.venv\Scripts\python -m sphinx -n -W --keep-going -b html docs docs/_build/html
```

Ouvrir `docs/_build/html/index.html`. Les textes Sphinx remplacent le rapport PDF traditionnel. Ils doivent intégrer équations, figures, sources, paramètres et résultats permettant de reproduire le travail.

## Dépôt et validation

Suivre [CONTRIBUTING.md](CONTRIBUTING.md) : branche de travail, commits explicites, Pull Request, contrôle Sphinx puis revue de l'enseignante. La fusion dans `main` déclenche la publication automatique.
