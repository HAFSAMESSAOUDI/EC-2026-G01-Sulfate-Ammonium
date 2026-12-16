# Groupe 01 — Évaporation et Cristallisation 2026

**Conception et optimisation d’une unité d’évaporation-cristallisation du sulfate d’ammonium : rendement, énergie et granulométrie des cristaux.**

**Étudiants :** REDDADI Oumnia ; CHOUMAIS Hanae  
**Encadrement et propriétaire :** [HAFSAMESSAOUDI](https://github.com/HAFSAMESSAOUDI)

> Projet du Groupe 01 : modèles DWSIM, moteur Python, application CRYSTALOPT 360 V3 et documentation scientifique en ligne.

[Documentation Sphinx](https://HAFSAMESSAOUDI.github.io/EC-2026-G01-Sulfate-Ammonium/) · [Catalogue du module](https://github.com/HAFSAMESSAOUDI/Evaporation-Cristallisation-2026)

Le lien de documentation devient accessible après activation de GitHub Pages et réussite du premier déploiement.

## Objectif

Étudier le procédé attribué, établir les bilans de matière et d'énergie, justifier les modèles thermodynamiques et comparer les simulations DWSIM et Python. Développer une interface graphique et analyser les possibilités d'optimisation.

## Organisation

| Dossier | Contenu |
| --- | --- |
| `DWSIM/` | Flowsheet natif, données d'entrée et version DWSIM |
| `Python/` | Modèles, calculs, dépendances et instructions d'exécution |
| `GUI/` | Sources de l'interface et guide de lancement |
| `Resultats/` | Données CSV, graphiques, scénarios et comparaison |
| `docs/` | Documentation scientifique Sphinx en français |
| `Presentation/` | Présentation finale : 15 diapositives maximum |

## Installation et utilisation

**DWSIM :** consulter le [guide des modèles natifs](DWSIM/README.md), qui précise les versions, hypothèses et fichiers S0, S1 et S3.

**Python et GUI :** [CRYSTALOPT 360 V3](GUI/README.md) utilise Python 3.10+ (bibliothèque standard), HTML/CSS/JavaScript et un serveur local. Le [code complet](GUI/CRYSTALOPT-360/) et le [ZIP téléchargeable](GUI/CRYSTALOPT-360-V3.zip) sont disponibles. Depuis la racine du dépôt :

```powershell
cd GUI/CRYSTALOPT-360
python -m unittest discover -s tests -v
python app.py
```

Le navigateur ouvre l'adresse locale `http://127.0.0.1:8501`. Le [guide Sphinx illustré](docs/06_gui.rst) décrit le parcours de démonstration ; les [résultats comparatifs](docs/07_resultats.rst) incluent le recalcul DWSIM de S3.

**Application en ligne :** pas encore déployée. Le lien public sera ajouté ici et dans le guide GUI lorsqu'un hébergement fonctionnel aura été testé. GitHub Pages héberge la documentation statique, pas le serveur Python.

## Documentation Sphinx

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r docs/requirements.txt
.\.venv\Scripts\python -m sphinx -n -W --keep-going -b html docs docs/_build/html
```

Ouvrir `docs/_build/html/index.html`. Les textes Sphinx remplacent le rapport PDF traditionnel. Ils doivent intégrer équations, figures, sources, paramètres et résultats permettant de reproduire le travail.

## Dépôt et validation

Suivre [CONTRIBUTING.md](CONTRIBUTING.md) : branche de travail, commits explicites, Pull Request, contrôle Sphinx puis revue de l'enseignante. La fusion dans `main` déclenche la publication automatique.

