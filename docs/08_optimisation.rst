Analyse critique et optimisation
================================

Objectif et variables de décision
----------------------------------

Le modèle de référence est conservé dans 
``DWSIM/Sulfate_3_effets.dwxml``. La configuration de Koresawa et al.
(2004, figure 1) est adaptée à un scénario nominal hypothétique : 10 000 kg/h
de solution à 25 °C et 40 % massique de sulfate d'ammonium, trois DTB à 90,
65 et 40 °C. L'objectif est d'augmenter la récupération du sel et de réduire
la demande de vapeur fraîche par tonne de cristaux secs.

Les variables de décision étudiées sont la répartition de la solution fraîche,
les températures de préchauffage et le débit de vapeur fraîche. Les températures
des DTB et les hypothèses de croissance cristalline sont conservées. Le scénario
amélioré est évalué par simulation stationnaire ; il ne constitue pas une preuve
d'optimalité globale.

Modifications du schéma
-----------------------

* Trois récupérateurs E-101 à E-103 préchauffent la solution fraîche par la
  chaleur sensible des condensats. La chaleur latente de la vapeur chauffante
  reste destinée au DTB correspondant.
* La répartition initiale égale est remplacée par 38 %, 34 % et 28 %.
* Les températures de préchauffage sont respectivement 60, 50 et 35 °C.
* Le débit de vapeur fraîche passe de 2 300 à 2 150 kg/h à 120 °C.

Les contraintes de faisabilité sont un pincement minimal de 10 K, des fractions
positives dont la somme vaut un, une évaporation et une cristallisation positives,
une masse d'eau résiduelle positive et des bilans de matière et d'énergie fermés.
La chaleur sensible récupérée est estimée à 211,83 kW pour les trois effets.

Comparaison des scénarios DWSIM
-------------------------------

.. list-table:: Résultats des deux simulations (scénarios estimés)
   :header-rows: 1
   :widths: 40 20 20 20

   * - Indicateur
     - Référence
     - Amélioré
     - Variation
   * - Vapeur fraîche (kg/h)
     - 2 300
     - 2 150
     - -6,52 %
   * - Cristaux secs (kg/h)
     - 3 024,26
     - 3 267,93
     - +8,06 %
   * - Rendement de récupération du sel (%)
     - 75,61
     - 81,70
     - +6,09 points
   * - Puissance latente externe (kW)
     - 1 416,93
     - 1 324,52
     - -6,52 %
   * - Énergie thermique spécifique (kWh/t de cristaux)
     - 468,52
     - 405,31
     - -13,49 %
   * - D50 indicatif (mm)
     - 2,35
     - 2,35
     - Inchangé

Le rendement est le rapport de la production de cristaux secs à la quantité
de sel frais (4 000 kg/h), exprimé en pourcentage. L'énergie spécifique est
la puissance latente brute externe divisée par la production de cristaux en t/h.
Elle ne représente pas la consommation énergétique totale d'une usine, et ne
comprend ni le pompage ni la production du vide.

Le bilan global du scénario amélioré, hors circuit de chauffage, donne
10 000 kg/h = 3 267,93 kg/h de cristaux secs + 5 098,44 kg/h d'eau évaporée
+ 1 633,63 kg/h de liqueur mère finale, aux arrondis près.

Analyse critique et suite de l'étude
------------------------------------

La granulométrie indicative provient du modèle MSMPR idéal, avec une vitesse
de croissance supposée de 0,32 mm/h et un temps de séjour de 2 h. Le D50 reste
donc inchangé à 2,35 mm. L'amélioration granulométrique ne peut être affirmée
sans une étude cinétique de nucléation et de croissance, ainsi que de la
sursaturation et du temps de séjour.

Les calculs de cristallisation sont réalisés par les scripts intégrés à DWSIM
à partir de la solubilité et des bilans, et non par un équilibre ionique
solide-liquide rigoureux. Le modèle ne dimensionne pas les échangeurs et
ne démontre pas la pureté réelle des cristaux. Les résultats ne doivent pas
être présentés comme des mesures expérimentales de l'article de référence.
La sensibilité des résultats aux paramètres, la validation industrielle et
la comparaison indépendante avec Python restent à conduire.

Les fichiers de reproduction et le détail des résultats figurent dans
``DWSIM/Sulfate_3_Effets_Optimise.dwxmz`` (DWSIM 9.0.4) et
``DWSIM/Optimisation.md``.
