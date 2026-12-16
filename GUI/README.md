# CRYSTALOPT 360 · Interface locale

[Télécharger le ZIP](CRYSTALOPT-360-V3.zip) puis extraire le dossier ou ouvrir [les sources](CRYSTALOPT-360/). Depuis le dossier contenant `app.py`, utiliser Python 3.10 ou plus récent. La bibliothèque standard suffit.

~~~powershell
python app.py
~~~

Ouvrir [le simulateur](http://127.0.0.1:8501/) et laisser le terminal ouvert. Le serveur Python recalcule les scénarios sans lancer DWSIM. Les vues HTML et JavaScript partagent les mêmes bilans.

## Démonstration

Choisir S3. Vérifier les 10 000 kg/h à 40 % massique et 25 °C, la vapeur à 2 236 kg/h et le partage 44/28/28 %. Le rendement attendu est de 87,25 % et l’énergie spécifique de 394,71 kWh/t. Le D50 de 2,80 mm est théorique.

Dans **Validation DWSIM**, distinguer les indicateurs arrondis et les 27 débits de référence de S0, S1 et S3. Une nouvelle saisie est facultative et reste locale. S2 et les réglages personnalisés ne disposent pas de référence DWSIM intégrée.

[Plages et diagnostics](../docs/06_gui.rst) · [Détail S3](CRYSTALOPT-360/DWSIM_S3.md) · [Guide complet](CRYSTALOPT-360/README.md)
