# Résultats du groupe 01 · Sulfate d’ammonium

[Consulter les sept figures en PDF](graphiques/Figures_G01.pdf) · [Script de génération](graphiques.py) · [Données complètes](scenarios.json)

Base commune de 10 000 kg/h à 25 °C avec 40 % massique de sulfate. Les DTB fonctionnent à 90, 65 et 40 °C.

| Cas | Configuration | Origine des résultats |
|---|---|---|
| S0 | Référence sans récupération | Python et sorties DWSIM enregistrées |
| S1 | Préchauffage et partage 38/34/28 % | Python et sorties DWSIM enregistrées |
| S2 | S0 avec séjour ajusté | Python |
| S3 | Partage 44/28/28 % et séjour ajusté | Python et sorties DWSIM 10.3.0 recalculées |

## Reproduire les figures

Depuis la racine du dépôt avec Python 3.12 ou ultérieur, dans un environnement virtuel.

~~~powershell
python -m pip install matplotlib==3.10.8
python analyse.py
python Resultats/graphiques.py
~~~

Le premier script régénère les données nominales. Le second lit les fichiers locaux et écrit les PNG haute résolution et le PDF. Pour retracer les figures à données inchangées, seule la dernière commande est nécessaire après installation.

## Données et unités

- [Indicateurs](indicateurs.csv) et [bilans par effet](effets.csv) · débits en kg/h, puissances en kW, énergie en kWh/t, températures en °C, pressions en kPa absolus, tailles en mm. Le rendement et la classe cible sont en %, l’économie de vapeur en kg d’eau évaporée par kg de vapeur fraîche.
- [Courants S1](courants.csv) · état physique, fraction massique, pression et température.
- [Sensibilité](sensibilite.csv) · les débits sont en kg/h, le titre en fraction massique, le séjour en h et la croissance en mm/h. Les cellules vides correspondent aux points rejetés.
- [Pareto](pareto.csv) · compromis de la grille discrète.
- [Comparaison](comparaison.csv) et [écarts](ecarts.csv) · écart absolu |Python − DWSIM| en kg/h. L’écart relatif vaut 100 × écart absolu / |DWSIM| pour une référence non nulle. Les écarts précèdent l’arrondi des débits.

## 1. Rendement et production

S1 récupère 81,70 % du sel contre 75,61 % en S0. S2 conserve le bilan de S0 puisque seul le temps de séjour change.

![Rendement et production](graphiques/01_rendement.png)

## 2. Vapeur et énergie spécifique

De S1 à S3, il faut 86 kg/h de vapeur de plus. La production augmente suffisamment pour réduire la consommation de 405,31 à 394,71 kWh/t.

![Vapeur et énergie spécifique](graphiques/02_energie.png)

## 3. Répartition par cristalliseur

En S1, chaque effet produit entre 1 072 et 1 119 kg/h de cristaux. En S3, le premier effet reçoit 44 % de la solution fraîche.

![Répartition par cristalliseur](graphiques/03_effets.png)

## 4. Granulométrie massique

La médiane atteint 2,80 mm en S2 et S3. La part entre 2,24 et 3,36 mm passe pourtant de 30,50 % à 30,29 %. La médiane seule ne garantit pas le calibre.

![Granulométrie massique](graphiques/04_granulometrie.png)

## 5. Sensibilité autour de S1

Sur 125 essais, cinq sont rejetés. En bas à droite, lire le séjour en bas et la croissance en haut. Les deux variations relatives donnent le même D50 car il dépend du produit G × τ.

![Sensibilité autour de S1](graphiques/05_sensibilite.png)

## 6. Front de Pareto

Les trois points non dominés proviennent de 3 907 évaluations dont 1 010 admissibles. Le passage de 2 279 à 2 322 kg/h de vapeur ajoute moins de 0,5 kg/h de cristaux.

![Front de Pareto](graphiques/06_pareto.png)

## 7. Comparaison DWSIM et Python

Les 27 écarts absolus restent sous 0,001 kg/h. Les valeurs DWSIM proviennent des sorties enregistrées. Pour S3, l’écart maximal de débit vaut 1,59 × 10⁻¹² kg/h.

![Comparaison DWSIM et Python](graphiques/07_comparaison.png)
