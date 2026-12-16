# Préparation du dépôt et hébergement — CRYSTALOPT 360 V3

## Test local
Ouvrir le dossier CRYSTALOPT-360 dans VS Code (Python 3.10+). 
```powershell
python -m unittest discover -s tests -v
python app.py
```
Aucun package pip nécessaire. Pour arrêter : Ctrl+C.

## Dépôt du groupe EC-2026-G01-Sulfate-Ammonium
Ne pas écraser le travail déjà publié par Oumnia. Partir d'un clone à jour du dépôt de la prof et créer une branche de contribution. Avant tout commit, faire `git status` et vérifier la liste des fichiers.

- Copier le dossier autonome CRYSTALOPT-360 dans `GUI/CRYSTALOPT-360/`. **Une seule source de référence du moteur** : `GUI/CRYSTALOPT-360/engine/`.
- Dans `Python/`, ajouter un README qui pointe vers ce moteur et ses tests (ou, si la prof exige une copie distincte, créer un instantané du moteur en indiquant sa version ; ne pas maintenir deux moteurs différents).
- Conserver les fichiers DWSIM existants. La copie S1 dans `reference/` est incluse pour l'ouverture depuis l'application, pas pour remplacer le travail publié.
- Copier `docs/04_simulation_python.rst` dans le dossier de documentation Sphinx du dépôt, sous un nom libre, ajouter le chapitre au toctree existant et vérifier les liens.
- Ajouter les résultats exportés dans `Resultats/` après vérification dans DWSIM.
- Ne jamais commiter `.venv/`, `__pycache__/`, fichiers de secrets ou identifiants. Ne pas écraser le README ni les workflows de la prof.

Exemple après avoir ajouté les fichiers voulus (adapter le nom de la branche) :
```bash
git switch -c hanae-crystalopt-v3
git add GUI/CRYSTALOPT-360 Python/README.md docs/04_simulation_python.rst
git status
git commit -m "Add CrystalOpt 360 GUI and Python model"
git push -u origin hanae-crystalopt-v3
```
Puis ouvrir une pull request vers la branche demandée par la prof. Ne lancer ces commandes qu'après lecture du statut. Aucun push n'est effectué par l'application.

## Hébergement (GUI dynamique, pas GitHub Pages seule)
La documentation Sphinx est statique ; la GUI requiert un serveur Python pour les API. Pour une plateforme capable d'exécuter un service Python :
- Dossier racine du service : `GUI/CRYSTALOPT-360` (ou le dossier autonome de cette archive).
- Démarrage : `python app.py --host 0.0.0.0 --no-browser`.
- La variable PORT fournie par l'hébergeur est utilisée ; défaut 8501. Le choix du fournisseur, du compte et de l'URL reste à faire.
- Un Dockerfile est également fourni. Pour un essai local avec Docker : `docker build -t crystalopt360 .` puis `docker run --rm -p 8501:8501 crystalopt360`.
- Le serveur HTTP standard Python convient à une démonstration académique ; pour un service Internet, utiliser un hébergeur avec proxy HTTPS, limites de requêtes et ressources, contrôle d'accès si nécessaire. N'exposer aucun identifiant ni donnée sensible.
- Tester le lien depuis une fenêtre privée et vérifier Simulation, Validation et 3D, puis reporter l'URL dans le README du dépôt et la documentation. Le fichier PDF s'obtient avec Imprimer / enregistrer PDF sur la page Synthèse.

Aucun hébergement public n'a encore été effectué par cette archive.
