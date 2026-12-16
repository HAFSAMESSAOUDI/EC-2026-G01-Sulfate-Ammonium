# Modèle scientifique CRYSTALOPT 360 V3

Moteur Python stationnaire : bilans matière et énergie, solubilité, MSMPR indicatif et optimisation discrète.

Python 3.10+ ; aucune dépendance externe nécessaire. Depuis ce dossier :

```bash
python -m unittest discover -s tests -v
```

Copie identique du moteur autonome de [l’application GUI](../../GUI/CRYSTALOPT-360/). Pour la maintenance, modifier le moteur dans la GUI et synchroniser les fichiers de ce dossier. Les résultats calculés sont académiques et les neuf débits nominaux de S3 ont été comparés aux sorties DWSIM 10.3.0 du 16 décembre 2026. S2 reste une simulation Python.
