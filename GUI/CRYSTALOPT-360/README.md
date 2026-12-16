# CRYSTALOPT 360 — Simulateur d'évaporation-cristallisation

**Groupe 01 — CHOUMAIS Hanae & REDDADI Oumnia**  
FST Settat · Cycle ingénieur Procédés et Ingénierie Chimique

## Démarrage rapide sous Windows (VS Code)

1. Extraire l'archive ZIP, puis ouvrir le dossier `CRYSTALOPT-360` dans VS Code.
2. Installer Python 3.10 ou supérieur s'il n'est pas déjà disponible.
3. Ouvrir Terminal → Nouveau terminal et exécuter :

   ```powershell
   python app.py
   ```

   Si Windows ne reconnaît pas `python`, essayer `py app.py`.
4. Le navigateur s'ouvre automatiquement à **http://127.0.0.1:8501**. Si nécessaire, copier cette adresse dans Chrome ou Edge.
5. Pour arrêter l'application : Ctrl+C dans le terminal.

Aucune installation pip nécessaire. Tout le calcul est en Python standard ; l'interface HTML/CSS/JavaScript et le rendu 3D sont locaux. Ne pas lancer directement index.html : le serveur Python assure les calculs. Le raccourci `LANCER.bat` ou le lancement F5 dans VS Code (extension Python) sont également disponibles. En cas de port occupé : `python app.py --port 8502`.

## Parcours conseillé

- **Accueil** : couverture académique puis même formulaire de simulation et mêmes résultats, directement sur la page.
- **Vue d'ensemble** : indicateurs, comparaison S0–S3 et résultats des trois DTB.
- **Jumeau 3D** : glisser pour orbiter, molette pour zoomer, survol/clic pour identifier les flux et les équipements. Les lignes et les grains du voyant sont animés. Les échangeurs de récupération sont affichés lorsqu'ils sont activés.
- **Simulation** : modifier débit, titre massique, vapeur, températures, répartition, récupération, G et τ. Les répartitions doivent totaliser 100 %. Les scénarios nominaux ne sont jamais remplacés ; les calculs personnalisés alimentent « Perso. ».
- **Énergie** : puissance, récupération des condensats et économie de vapeur.
- **Granulométrie** : distributions cumulée et massique théoriques, D10/D50/D90, cible ±20 %, exploration de G et τ.
- **Sensibilité** : balayage de cinq paramètres avec exclusion des cas infaisables.
- **Optimisation** : rechercher un candidat, explorer les points faisables et le front non dominé discret, appliquer les conditions sélectionnées.
- **Validation DWSIM** : valeurs nominales documentées, écarts relatifs et export.
- **Documentation** : note PDF, fichier DWSIM optimisé et chapitre RST sous `docs/`.

## Scénarios nominaux

Les valeurs numériques sont celles du modèle de groupe inspiré de Koresawa et al. (2004), **pas des résultats mesurés dans l'article**. Débit frais commun 10 000 kg/h, fraction massique de sulfate 40 %, températures des DTB 90/65/40 °C.

| Code | Configuration | Cristaux (kg/h) | Rendement (%) | Énergie (kWh/t) | D50 indicatif (mm) |
|---|---|---:|---:|---:|---:|
| S0 | Sans récupération de chaleur | 3024,26 | 75,61 | 468,52 | 2,35 |
| S1 | Pré-chauffage, répartition, vapeur optimisés selon le modèle DWSIM du groupe | 3267,93 | 81,70 | 405,31 | 2,35 |
| S2 | S0 + ajustement théorique de τ à G constant | 3024,26 | 75,61 | 468,52 | 2,80 |
| S3 | Recherche discrète avec rendement et purge minimale, τ cible | 3489,87 | 87,25 | 394,71 | 2,80 |

Le D50 est une estimation issue du même modèle MSMPR dans les deux outils ; pas une mesure ni une prédiction cinétique validée. La comparaison S0/S1 reproduit les équations des scripts DWSIM. Les modèles ne constituent donc pas deux validations physiques indépendantes. Les valeurs de S3 sont obtenues par le moteur Python : elles ne sont pas encore reproduites dans DWSIM.

## Moteur scientifique

`engine/model.py` : bilans massiques et thermiques stationnaires, solubilité interpolée, températures de vapeur (BPE constant), pression estimée par Antoine, récupération sensible des condensats sous contrainte de pincement, rendement sec et distribution MSMPR.

`engine/optimization.py` : recherche déterministe discrète sur débit vapeur, répartition, préchauffage. Rendement minimal paramétrable et purge finale ≥ 10 % du débit frais (hypothèse de cette application). Le séjour est ajusté à la cible de D50 dans la plage 0,5–4 h. Objectif de sélection : énergie spécifique minimale parmi les candidats faisables ; le front non dominé est relatif au domaine exploré. Si la cible de taille n'est pas réalisable dans cette plage, le D50 reste une approximation. Ne garantit pas un optimum global.

La note scientifique complète fournit les relations et sources. Les conditions de dimensionnement, pertes du modèle, paramètres cinétiques G/τ, classification, agglomération et brisure doivent être validés expérimentalement avant toute utilisation industrielle. La géométrie animée est conceptuelle (pas CFD ni dimensionnement mécanique).

## Structure

- `app.py` : serveur HTTP et API JSON.
- `engine/` : moteur Python indépendant et optimisation.
- `static/` : interface, graphiques et projection 3D interactive.
- `reference/` : note mathématique PDF et modèle DWSIM optimisé.
- `docs/` : chapitre Sphinx en RST (à intégrer à la documentation du groupe).
- `tests/` : tests unitaires et serveur.

## Vérification et hébergement

```bash
python -m unittest discover -s tests -v
```

Le serveur est local par défaut. Pour un futur hébergement sur une plateforme acceptant Python, commande de démarrage : `python app.py --host 0.0.0.0 --no-browser` (le port est lu depuis PORT si fourni). Aucun déploiement public ni push GitHub n'est effectué par cette archive.

## V3 : comparaison scientifique et synthèse

- Comparaison à Koresawa : topologie et méthode, pas de transfert des valeurs du groupe vers l'article.
- Références nominales S0/S1 conservées ; les observations DWSIM réelles (saisie manuelle, provenance, écarts) sont séparées et enregistrées localement dans le navigateur. Exporter le CSV pour conserver les résultats.
- S3 : conditions exactes exportables et protocole DWSIM dans DWSIM_S3_A_VERIFIER.md. Aucune exécution DWSIM n'est fournie.
- Synthèse : cas nominaux, conditions, bilan du cas actif et impression/enregistrement PDF.
- Navigation défilable, axes de sensibilité explicitement libellés.
- DEPLOIEMENT.md explique l'intégration au dépôt et l'hébergement ; Dockerfile fourni, sans publication automatique.
- Chapitre Sphinx complémentaire : docs/04_simulation_python.rst, à intégrer au toctree existant.
