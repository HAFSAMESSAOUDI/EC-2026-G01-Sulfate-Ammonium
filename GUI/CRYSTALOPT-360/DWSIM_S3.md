# S3 · Recalcul sous DWSIM 10.3.0

Le 16 décembre 2026, les trois DTB ont été calculés à 22 h 35 et sauvegardés à 22 h 53. Les sorties de [la sauvegarde](reference/Sulfate_3_Effets_S3_Recalcule.dwxmz) servent de référence. Le titre interne historique « A RECALCULER » subsiste dans le fichier. Les trois statuts Calculated sont vrais.

## Conditions nominales

Solution de 10 000 kg/h à 25 °C et 40 % massique de sulfate. Vapeur de 2 236 kg/h à 120 °C. Partage 44/28/28 %, préchauffages à 67/42/39 °C, DTB à 90/65/40 °C. Pincement minimal 10 K, efficacité 96 %, élévation ébullioscopique 10 K, croissance 0,32 mm/h et séjour 2,382858 h.

| DTB | Cristaux (kg/h) | Vapeur (kg/h) | Liqueur (kg/h) |
|---|---:|---:|---:|
| 1 | 1 052,56 | 1 923,24 | 1 424,20 |
| 2 | 1 262,68 | 1 762,73 | 1 198,79 |
| 3 | 1 174,63 | 1 685,79 | 1 138,37 |

Les débits non arrondis donnent 3 489,87 kg/h de cristaux, 5 371,76 kg/h d’eau évaporée et 1 138,37 kg/h de purge. La récupération atteint 87,25 % et l’énergie spécifique 394,71 kWh/t sur la base de la puissance latente externe.

Le plus grand écart absolu des neuf débits S3 vaut 1,59 × 10⁻¹² kg/h. Le [CSV du groupe](reference/comparaison.csv) réunit les 27 débits S0, S1 et S3. S2 reste un cas Python. Le D50 de 2,80 mm est une estimation MSMPR sans validation expérimentale.

## Nouvelle exécution

Ouvrir une copie de la sauvegarde, vérifier les conditions ci-dessus, relancer le solveur puis relever les sorties des trois DTB. Comparer les débits avant arrondi. Pour les indicateurs globaux, additionner les trois productions de cristaux et les trois vapeurs, puis retenir uniquement la dernière liqueur comme purge. Utiliser la saisie facultative de la page Validation DWSIM et indiquer la provenance. Toute modification des conditions demande une nouvelle comparaison.
