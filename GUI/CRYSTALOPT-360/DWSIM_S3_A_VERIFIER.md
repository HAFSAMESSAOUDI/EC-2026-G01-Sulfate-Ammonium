# Protocole de reproduction de S3 dans DWSIM 9.0.4

**S3 est une proposition Python non exécutée dans DWSIM.** Le fichier S1 fourni reste inchangé ; faire Enregistrer sous avant de modifier le modèle dans DWSIM. Ne pas utiliser les anciennes valeurs mémorisées comme résultats S3.

1. Ouvrir le modèle optimisé du groupe (S1). Créer une copie de travail distincte, par exemple S3_multicritere_a_resoudre.dwxmz.
2. Alimentation : 10 000 kg/h, 40 % massique sulfate d'ammonium, 25 °C. Vapeur fraîche pure : 2 236 kg/h à 120 °C.
3. Dans le bloc de répartition, renseigner les variables alpha1, alpha2, alpha3 à 0,44 / 0,28 / 0,28.
4. Dans E-101, E-102, E-103, renseigner les variables T_cible_C à 67 / 42 / 39 °C. Maintenir récupération activée, pincement minimal 10 K et efficacité 0,96.
5. Dans les trois DTB, garder les températures de solution 90 / 65 / 40 °C, la BPE 10 K et Cp solution 3,1 kJ/(kg·K), Cp eau 4,18 kJ/(kg·K). G = 0,32 mm/h et tau_h = 2,3828581825 h (D50 indicatif, pas mesuré).
6. Recalculer tous les blocs et flux dans DWSIM. Vérifier succès de résolution et bilans, contrôler les propriétés et unités (kg/s dans l'API interne). Si erreur, ne pas substituer les nombres Python.
7. Extraire ou calculer les indicateurs sur la même base : somme des cristaux secs, V1+V2+V3, purge finale, rendement sel, puissance externe brute / tonnes de cristaux, débit vapeur fraîche. 
8. Dans l'application Python > Comparaison scientifique, choisir S3, renseigner provenance (nom du fichier, version, date), saisir les valeurs obtenues et exporter les écarts CSV. S0/S1 peuvent aussi être relancés et saisis.

| Indicateur | Prédiction Python S3 | DWSIM après résolution |
|---|---:|---|
| Cristaux secs kg/h | 3 489,87 | À renseigner |
| Rendement sel % | 87,2468 | À renseigner |
| Énergie spécifique kWh/t | 394,7137 | À renseigner |
| Vapeur fraîche kg/h | 2 236 | À renseigner |
| Eau évaporée kg/h | 5 371,76 | À renseigner |
| Purge finale kg/h | 1 138,37 | À renseigner |

La cohérence de la taille théorique calculée par la même expression ne constitue pas une validation granulométrique indépendante. Les cinétiques et l'hydrodynamique nécessitent une calibration indépendante.
