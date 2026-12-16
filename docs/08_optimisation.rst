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
La comparaison numérique est présentée au chapitre 7. La validation industrielle reste à conduire.

Les fichiers de reproduction et le détail des résultats figurent dans
``DWSIM/Sulfate_3_Effets_Optimise.dwxmz`` (DWSIM 9.0.4) du dépôt.

Attribution des gains
-------------------------

En modifiant seulement le partage de S0, la récupération tombe à 74,64 %
et la consommation monte à 474,59 kWh/t. En ajoutant les préchauffages de S1
à 2 300 kg/h, on atteint 88,92 % et 398,39 kWh/t. La baisse de vapeur
à 2 150 kg/h conduit à S1. Les interactions empêchent d’attribuer tout le gain au partage.

Recherche numérique de S3
----------------------------

#. Fixer le séjour à D50 cible / (3,67206 G), borné entre 0,5 et 4 h. Pour 2,8 mm et 0,32 mm/h, on obtient 2,382858 h.
#. Explorer 21 niveaux de vapeur de 72 à 112 % de la base avec un plancher de 500 kg/h et inclure le réglage initial.
#. Parcourir huit valeurs de la première fraction et six de la deuxième, complétées des réglages actuels. La troisième complète le débit et doit rester entre 20 et 44 %.
#. Tester 65, 85 et 100 % de la hausse de température proposée par le moteur. Écarter les configurations incompatibles avec les bilans, le pincement, la récupération minimale de 75,61 % et la purge minimale de 10 % du débit frais.
#. Classer par énergie croissante, puis rendement décroissant et enfin erreur sur D50. Le séjour est calculé séparément. Cette recherche discrète ne garantit aucune optimalité continue.

Sur 3 907 évaluations, 1 010 sont admissibles, répétitions comprises.
Le premier point retient 44/28/28 %, 67/42/39 °C et 2 236 kg/h de vapeur.
Le front regroupe les points pour lesquels améliorer un critère dégrade l’autre.

.. csv-table:: Front de Pareto calculé par la V3
   :file: ../Resultats/pareto.csv
   :header-rows: 1

Le deuxième point ajoute 61,41 kg/h de produit pour 43 kg/h de vapeur.
Le troisième demande encore 43 kg/h pour moins de 0,5 kg/h supplémentaire.
Cette faible différence justifie de vérifier les incertitudes avant tout choix.

:download:`Front de Pareto <../Resultats/pareto.csv>`

Figures commentées
---------------------

:download:`Recueil PDF des sept figures <../Resultats/graphiques/Figures_G01.pdf>` · :download:`Script Matplotlib <../Resultats/graphiques.py>`

.. figure:: ../Resultats/graphiques/06_pareto.png
   :width: 100%
   :alt: Front de Pareto

   Les trois points non dominés proviennent de 3 907 évaluations dont 1 010 admissibles. Le passage de 2 279 à 2 322 kg/h de vapeur ajoute moins de 0,5 kg/h de cristaux.

