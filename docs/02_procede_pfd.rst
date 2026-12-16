Conception et circulation des flux
=========================================

.. figure:: _static/pfd.svg
   :width: 100%

   Schéma de principe du scénario amélioré, adapté de la configuration à trois effets de Koresawa et al. (2004). Les récupérateurs et les débits correspondent à notre modèle.

Comment lire le schéma
------------------------

La solution fraîche arrive à 25 °C. Le répartiteur l’envoie simultanément vers
trois effets. En revanche, la vapeur et la liqueur suivent deux cascades distinctes.
La vapeur cède sa chaleur sur le côté chauffage. La liqueur contenant le sulfate
dissous rejoint l’alimentation de l’effet suivant.

.. list-table:: Débits du cas amélioré en kg/h
   :header-rows: 1

   * - Effet
     - Frais
     - Liqueur reçue
     - Vapeur produite
     - Cristaux
     - Liqueur sortante
   * - DTB-1
     - 3 800
     - 0
     - 1 826,89
     - 1 072,78
     - 900,33
   * - DTB-2
     - 3 400
     - 900,33
     - 1 672,93
     - 1 076,64
     - 1 550,75
   * - DTB-3
     - 2 800
     - 1 550,75
     - 1 598,62
     - 1 118,51
     - 1 633,63

Fonction des équipements
-------------------------

Dans un cristalliseur à tube de circulation et déflecteur (DTB), la circulation
maintient les cristaux en suspension. L’évaporation concentre la solution et
favorise le dépôt du soluté sur les cristaux. Le modèle représente le soutirage
et la séparation par un débit équivalent de cristaux secs. Il ne décrit pas
l’hydrodynamique interne ni le rendement réel d’une centrifugeuse.

Les récupérateurs E-101 à E-103 préchauffent les branches à 60, 50 et 35 °C.
La vapeur de chauffe entre à 120, 80 et 55 °C pour des solutions à 90, 65 et
40 °C. Les écarts moteurs sont donc 30, 15 et 15 K. La température décroissante
permet de réutiliser la vapeur malgré l’élévation du point d’ébullition.

Les trois produits solides sont les courants 110, 210 et 310. Les courants 107
et 207 restent internes. Seul le courant 307 quitte la cascade comme purge.
Les vapeurs 111 et 211 sont condensées lors du chauffage suivant. Le courant
311 est la vapeur résiduelle. Additionner ces trois vapeurs mesure l’eau extraite,
sans ajouter une seconde fois leurs condensats.

Prédimensionnement indicatif
-----------------------------

Pour une zone de condensation isotherme, la relation A = Q/(U ΔT) donne
un premier ordre de grandeur de surface. Avec une valeur **hypothétique**
de U = 1 kW/(m² K), les puissances utiles de 1 271,54, 1 126,44 et
1 057,83 kW conduisent respectivement à 42,38, 75,10 et 70,52 m².
Si U est divisé par deux, les surfaces doublent. Ces estimations excluent
les préchauffeurs, l’encrassement et les pertes de charge. Il faut mesurer U
et préciser la géométrie avant tout dimensionnement définitif.


Caractéristiques des sorties S1
----------------------------------

.. csv-table:: Conditions internes avant séparation et détente
   :file: ../Resultats/courants.csv
   :header-rows: 1

La pression est celle de l’espace vapeur de chaque effet, calculée par Antoine
après correction de l’élévation ébullioscopique. Les cristaux sont supposés
secs et purs à la température de la suspension. Le modèle ne prédit ni
l’humidité du gâteau ni les pertes de charge en aval.
