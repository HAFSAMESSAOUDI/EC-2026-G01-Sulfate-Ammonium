# Optimisation énergétique de l'évaporation-cristallisation à triple effet

**Contribution : CHOUMAIS Hanae — Groupe 01**

Le fichier [Sulfate_3_Effets_Optimise.dwxmz](Sulfate_3_Effets_Optimise.dwxmz) constitue une proposition améliorée du modèle de référence [Sulfate_3_effets.dwxml](Sulfate_3_effets.dwxml), qui est conservé avec son [README](README.md). La configuration initiale est inspirée de la figure 1 de Koresawa et al. (2004), [article de référence](2004_196.pdf). Les valeurs comparées ci-dessous sont celles des deux scénarios simulés, et non des mesures expérimentales de l'article.

## 1. Modifications proposées

Le procédé conserve les trois cristalliseurs DTB (Draft Tube Baffle) en cascade, à 90, 65 et 40 °C. La vapeur produite dans un effet chauffe le suivant ; la liqueur mère est transférée vers l'effet suivant.

- **Récupération de chaleur des condensats :** ajout de trois blocs de calcul E-101, E-102 et E-103. La condensation fournit la chaleur latente aux DTB ; la chaleur sensible du condensat chaud préchauffe les trois fractions de solution fraîche. Le préchauffage réduit ainsi la chaleur sensible demandée dans les cristalliseurs.
- **Répartition de la solution :** passage d'une répartition égale à 38 %, 34 % et 28 %, pour mieux adapter l'alimentation aux conditions thermiques des effets.
- **Consommation de vapeur :** réduction du débit de vapeur fraîche de 2 300 à 2 150 kg/h, à conditions thermiques inchangées (120 °C à l'entrée).
- **Contraintes :** pincement thermique minimal de 10 K dans les récupérateurs, fractions positives de somme unitaire, évaporation et quantité de cristaux positives, eau résiduelle positive et bilans fermés.

Il s'agit d'un scénario amélioré proposé et évalué, et non de la preuve d'un optimum global.

## 2. Conditions et résultats par effet

L'alimentation totale est de 10 000 kg/h à 25 °C, 101,325 kPa absolus et 40 % massique de sulfate d'ammonium (4 000 kg/h de sel frais). Le modèle retient une élévation du point d'ébullition de 10 K, une efficacité thermique de 96 %, une capacité thermique de solution de 3,1 kJ/(kg·K) et de l'eau de 4,18 kJ/(kg·K).

| Indicateur | Effet 1 | Effet 2 | Effet 3 |
|---|---:|---:|---:|
| Fraction d'alimentation | 38 % | 34 % | 28 % |
| Débit de solution fraîche (kg/h) | 3 800 | 3 400 | 2 800 |
| Température après préchauffage (°C) | 60 | 50 | 35 |
| Température du cristalliseur (°C) | 90 | 65 | 40 |
| Chaleur sensible récupérée (kW) | 114,53 | 73,19 | 24,11 |
| Cristaux secs (kg/h) | 1 072,78 | 1 076,64 | 1 118,51 |
| Eau évaporée (kg/h) | 1 826,89 | 1 672,93 | 1 598,62 |

La récupération thermique interne totale est de 211,83 kW. Les trois pincements calculés sont respectivement de 48,12, 19,49 et 16,59 K : ils respectent la contrainte retenue. Le bilan global (hors circuit de chauffage) est :

10 000 ≈ 3 267,93 (cristaux secs) + 5 098,44 (eau évaporée) + 1 633,63 (liqueur mère finale), en kg/h.

## 3. Comparaison des performances

| Indicateur | Référence | Scénario amélioré | Variation |
|---|---:|---:|---:|
| Vapeur fraîche (kg/h) | 2 300 | 2 150 | −6,52 % |
| Production de cristaux secs (kg/h) | 3 024,26 | 3 267,93 | +8,06 % |
| Rendement de récupération du sel (%) | 75,61 | 81,70 | +6,09 points |
| Puissance latente brute de la vapeur fraîche (kW) | 1 416,93 | 1 324,52 | −6,52 % |
| Consommation thermique spécifique (kWh/t de cristaux) | 468,52 | 405,31 | −13,49 % |
| D50 indicatif (mm) | 2,35 | 2,35 | Inchangé |

Le rendement est défini par la masse de cristaux secs divisée par la masse de sel dans l'alimentation fraîche. La puissance latente externe est estimée avec la même relation des scripts (2501 − 2,36 T, en kJ/kg, T en °C). La consommation spécifique est cette puissance divisée par la production de cristaux en t/h. Il s'agit de la chaleur latente de vapeur fraîche, et non d'une consommation totale d'usine incluant pompage, vide et pertes de chaudière.

## 4. Reproduction dans DWSIM et limites

Ouvrir le fichier natif dans DWSIM 9.0.4 (version utilisée pour le test du modèle amélioré), puis lancer le solveur. Les sept blocs IronPython intégrés (répartiteur, trois récupérateurs et trois DTB) pilotent les bilans stationnaires ; aucune bibliothèque Python externe n'est nécessaire. Les entrées et résultats sont disponibles dans les variables des blocs. L'exécution est séquentielle, sans recyclage numérique explicite.

Les paquets utilisés sont **Ideal Solution (Aqueous Electrolytes)** pour les courants contenant du sel et **Steam Tables (IAPWS-IF97)** pour l'eau et la vapeur pures. Les phases saline liquide et solide sont spécifiées par les scripts : la cristallisation est calculée par bilan matière à partir de la solubilité interpolée, et non par un calcul rigoureux d'équilibre ionique solide-liquide. Aucune interaction binaire n'est ajustée dans les bilans. La table de solubilité, les relations de chaleur latente et de pression ainsi que les hypothèses sont celles explicitées dans le [README du scénario de référence](README.md). Les unités internes sont kg/s, K et Pa ; les variables de calcul utilisent kg/h, °C, kPa absolus, kW et mm.

Le modèle MSMPR indicatif conserve la vitesse de croissance G = 0,32 mm/h et le temps de séjour τ = 2 h, d'où D50 = 3,67206 G τ = 2,3501 mm. La granulométrie n'est donc pas améliorée ni validée expérimentalement : son optimisation nécessite des données cinétiques de nucléation, croissance, agglomération et une étude du temps de séjour/sursaturation. Le dimensionnement des échangeurs, la chaleur de cristallisation, l'hydrodynamique, la pureté réelle et les consommations auxiliaires restent à étudier.

La comparaison Python/DWSIM indépendante, l'étude de sensibilité et la validation à partir de données industrielles constituent les étapes suivantes.
