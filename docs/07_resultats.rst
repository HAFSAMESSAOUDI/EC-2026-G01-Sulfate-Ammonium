Résultats et vérification des bilans
======================================

.. csv-table:: Comparaison à 4 000 kg/h de sel frais
   :header: "Indicateur","S0","S1","S2","S3"

   "Vapeur fraîche (kg/h)",2300,2150,2300,2236
   "Cristaux secs (kg/h)",3024.26,3267.93,3024.26,3489.87
   "Récupération (%)",75.61,81.70,75.61,87.25
   "Eau évaporée (kg/h)",4798.35,5098.44,4798.35,5371.76
   "Purge (kg/h)",2177.39,1633.63,2177.39,1138.37
   "Énergie (kWh/t)",468.52,405.31,468.52,394.71
   "Chaleur récupérée (kW)",0,211.83,0,233.88
   "kg évaporés/kg vapeur",2.086,2.371,2.086,2.402
   "D10 (mm)",1.117,1.117,1.330,1.330
   "D50 (mm)",2.350,2.350,2.800,2.800
   "D90 (mm)",4.276,4.276,5.094,5.094
   "Classe cible (%)",30.496,30.496,30.288,30.288

S0 est la référence. S1 ajoute la récupération thermique et ajuste le partage
et la vapeur. S2 isole l’effet du séjour sur S0. S3 combine recherche thermique
et ajustement du séjour. S0, S1 et S3 sont comparés aux sorties DWSIM. S2 reste un calcul Python.

Contrôle global
-----------------

En S1, 10 000 − 3 267,93 − 5 098,44 − 1 633,63 = 0 kg/h.
À 40 °C, la concentration massique de saturation est voisine de 44,81 %.
Les 1 633,63 kg/h de purge emportent environ 732,07 kg/h de sel.
Avec les 3 267,93 kg/h de cristaux, on retrouve 4 000 kg/h.
Additionner les trois liqueurs compterait deux fois les transferts internes.

Granulométrie et produit valorisable
--------------------------------------

Le passage de 2 à 2,383 h déplace la distribution vers les grandes tailles.
Entre S1 et S3, la part massique entre 2,24 et 3,36 mm baisse de 0,21 point.
La production dans cette classe augmente néanmoins de 997 à 1 057 kg/h
environ, car le débit total augmente. La largeur relative (D90 − D10)/D50
reste proche de 1,34. Pour resserrer la distribution, il faudrait étudier
la classification ou le recyclage des fines.

.. raw:: html

   <div class="explore"></div>

Sensibilité autour de S1
--------------------------

Chaque série contient 25 essais à une variable. Les valeurs indiquent
les extrémités des intervalles calculables. Un essai rejeté ne vaut pas zéro.

.. csv-table::
   :header: "Variable","Intervalle valide","Valides","Réponse aux bornes"

   "Vapeur (kg/h)","1720 à 2508,33",23,"R de 61 à 98,94 %"
   "Alimentation (kg/h)","8500 à 12000",22,"R de 99,96 à 64,45 %"
   "Titre massique (%)","32 à 46",25,"Énergie de 705,80 à 307,21 kWh/t"
   "Croissance (mm/h)","0,16 à 0,48",25,"D50 de 1,18 à 3,53 mm"
   "Séjour (h)","1 à 3",25,"D50 de 1,18 à 3,53 mm"

Un point calculable peut enfreindre la purge minimale de l’optimiseur.
À 46 % de sel, contrôler la saturation à 25 °C avant de supposer
une alimentation liquide homogène.

Bilan de S3 après recalcul
----------------------------

Les trois débits de cristaux totalisent 3 489,87 kg/h, soit 87,25 % des
4 000 kg/h de sel entrant. Les vapeurs totalisent 5 371,76 kg/h et la
purge finale vaut 1 138,37 kg/h. Leur somme avec les cristaux donne
10 000 kg/h. Les deux premières liqueurs restent internes.

L’écart maximal de S3 concerne la liqueur du DTB-2. Les deux calculs
donnent 1 198,79 kg/h à deux décimales. Le tableau ci-dessous arrondit
les valeurs après calcul des écarts. Les CSV conservent les valeurs sources.

Concordance des sorties enregistrées
--------------------------------------

Les 27 écarts absolus sont inférieurs à 0,001 kg/h. Les colonnes comparent
les débits de cristaux, d’eau évaporée et de liqueur. Les deux implémentations
partagent leurs hypothèses. Cet accord vérifie la transcription des calculs.
Une campagne expérimentale reste nécessaire pour évaluer le modèle.

.. csv-table::
   :file: ../Resultats/tableau_rapprochement.csv
   :header-rows: 1

:download:`Indicateurs <../Resultats/indicateurs.csv>` ·
:download:`Détail des 12 bilans <../Resultats/effets.csv>` ·
:download:`125 essais <../Resultats/sensibilite.csv>` ·
:download:`Comparaison <../Resultats/comparaison.csv>` ·
:download:`Données intégrales <../Resultats/scenarios.json>`

Figures commentées
---------------------

:download:`Recueil PDF des sept figures <../Resultats/graphiques/Figures_G01.pdf>` · :download:`Script Matplotlib <../Resultats/graphiques.py>`

.. figure:: ../Resultats/graphiques/01_rendement.png
   :width: 100%
   :alt: Rendement et production

   S1 récupère 81,70 % du sel contre 75,61 % en S0. S2 conserve le bilan de S0 puisque seul le temps de séjour change.

.. figure:: ../Resultats/graphiques/02_energie.png
   :width: 100%
   :alt: Vapeur et énergie spécifique

   De S1 à S3, il faut 86 kg/h de vapeur de plus. La production augmente suffisamment pour réduire la consommation de 405,31 à 394,71 kWh/t.

.. figure:: ../Resultats/graphiques/03_effets.png
   :width: 100%
   :alt: Répartition par cristalliseur

   En S1, chaque effet produit entre 1 072 et 1 119 kg/h de cristaux. En S3, le premier effet reçoit 44 % de la solution fraîche.

.. figure:: ../Resultats/graphiques/04_granulometrie.png
   :width: 100%
   :alt: Granulométrie massique

   La médiane atteint 2,80 mm en S2 et S3. La part entre 2,24 et 3,36 mm passe pourtant de 30,50 % à 30,29 %. La médiane seule ne garantit pas le calibre.

.. figure:: ../Resultats/graphiques/05_sensibilite.png
   :width: 100%
   :alt: Sensibilité autour de S1

   Sur 125 essais, cinq sont rejetés. En bas à droite, lire le séjour en bas et la croissance en haut. Les deux variations relatives donnent le même D50 car il dépend du produit G × τ.

.. figure:: ../Resultats/graphiques/07_comparaison.png
   :width: 100%
   :alt: Comparaison DWSIM et Python

   Les 27 écarts absolus restent sous 0,001 kg/h. Les valeurs DWSIM proviennent des sorties enregistrées. Pour S3, l’écart maximal de débit vaut 1,59 × 10⁻¹² kg/h.

