# Simulation DWSIM du sulfate d’ammonium

## Ouverture

Ouvrir `Sulfate_3_effets.dwxml` dans DWSIM (version testée 10.3.0) et lancer le calcul. Les quatre scripts IronPython sont intégrés. Aucune donnée externe à importer. Les entrées des blocs DTB donnent accès aux hypothèses et leurs sorties aux bilans.

## Cas nominal estimé

| Paramètre | Valeur |
|---|---|
| Composants | Water et Ammonium Sulfate |
| Alimentation | 10 000 kg/h à 25 °C et 101,325 kPa absolus, 40 % massique de sel |
| Vapeur fraîche | 2 300 kg/h à 120 °C et 198,5 kPa absolus |
| Températures de solution | 90, 65 et 40 °C |
| Élévation du point d’ébullition | 10 K par effet |
| Efficacité thermique | 96 % |
| Croissance et séjour supposés | 0,32 mm/h et 2 h |
| Unités des scripts | kg/h, °C, kPa absolus, kW, mm. Les interfaces DWSIM utilisent kg/s, K et Pa. |

## Modèle et convergence

DWSIM assure les connexions et l’exécution des blocs. Le répartiteur envoie un tiers de la solution à chaque effet. Les trois blocs DTB calculent les bilans nets dans l’ordre 1, 2, 3. La vapeur chauffe l’effet suivant et la liqueur mère y est transférée séparément. Les recyclages internes sont regroupés dans les bilans. Le calcul est direct, sans boucle de recyclage explicite ni tolérance itérative propre aux scripts.

Le paquet Raoult’s Law sert de support aux courants. Aucun paramètre d’interaction binaire ajusté n’intervient dans les bilans. Ce paquet ne décrit pas la dissociation du sel ni les activités ioniques. La cristallisation solide-liquide est calculée par les scripts à partir de la solubilité, indépendamment du flash liquide-vapeur. Les débits de cristaux représentent des équivalents de sel sec. Exploiter les sorties des scripts pour les chaleurs et quantités cristallisées. Les propriétés de phase automatiques ne sont pas validées pour cette solution.

| Température (°C) | 20 | 40 | 60 | 80 | 100 |
|---|---:|---:|---:|---:|---:|
| Solubilité (kg sel/kg eau) | 0,754 | 0,812 | 0,874 | 0,941 | 1,033 |

Interpolation linéaire entre points. Pour chaque effet, la masse cristallisée est la masse de sel entrante moins la masse d’eau restante multipliée par la solubilité. Séparation supposée parfaite. Le calcul exige une évaporation positive, de l’eau résiduelle, un écart thermique positif et une cristallisation dans chaque effet.

La chaleur latente est estimée par 2501 − 2,36 T (kJ/kg, T en °C). Capacité thermique de solution de 3,1 kJ/(kg·K). Pression estimée par Antoine sur l’eau à la température de solution diminuée de 10 K. Chaleurs de dissolution et de cristallisation négligées. Aucun dimensionnement des surfaces ni calcul hydrodynamique.

## Résultats de contrôle

| Débit en kg/h | DTB-1 | DTB-2 | DTB-3 |
|---|---:|---:|---:|
| Cristaux secs | 1 162,94 | 946,90 | 914,41 |
| Eau évaporée | 1 827,37 | 1 547,52 | 1 423,46 |

Le fichier a été rouvert et recalculé avec DWSIM. Sur les débits non arrondis, la production totale est de 3 024,26 kg/h, soit 75,61 % du sel frais. Le bilan global du procédé hors circuit de chauffage donne 10 000 ≈ 3 024,26 + 4 798,35 + 2 177,39 kg/h (cristaux, eau évaporée, purge). Le D50 de 2,35 mm est indicatif et repose sur le modèle MSMPR idéal avec D50 = 3,67206 G τ. Les hypothèses de croissance restent à étalonner.

## Références

- [Koresawa et al., 2004, figure 1](https://www.jstage.jst.go.jp/article/apcche/2004/0/2004_0_196/_pdf/-char/en) pour la configuration adaptée. Les valeurs nominales sont des hypothèses de simulation.
- [Fertilizers Europe, tableau V](https://www.fertilizerseurope.com/wp-content/uploads/2007/08/Final-version-Storage-handling-and-transport-of-solid-fertilizers-18112015.pdf) pour les solubilités.


## Scénario S3

- [Entrées avant résolution](Sulfate_3_Effets_S3_A_Recalculer.dwxmz)
- [Sauvegarde recalculée sous DWSIM 10.3.0](Sulfate_3_Effets_S3_Recalcule.dwxmz)
- [Comparaison de 27 débits](../Resultats/comparaison.csv)

Le calcul du 16 décembre 2026 est enregistré dans les sorties des trois DTB.
Le titre interne du fichier initial reste inchangé. Pour S3, le script
`analyse.py` lit uniquement le fichier recalculé et contrôle le statut des blocs.
Le D50 calculé par MSMPR reste indicatif.
