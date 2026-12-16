Simulation du procédé avec DWSIM
=======================================

Trois fichiers natifs accompagnent le rapport. Les deux premiers servent à la comparaison. Le cas initial
``DWSIM/Sulfate_3_effets.dwxml`` a été recalculé sous DWSIM 10.3.0.
Le fichier ``DWSIM/Sulfate_3_Effets_Optimise.dwxmz`` contient le scénario
amélioré documenté sous DWSIM 9.0.4. Pour ce rapport, les valeurs enregistrées
dans les deux fichiers ont été extraites directement, sans relancer le solveur.

Configuration
--------------

Les composants sont *Water* et *Ammonium Sulfate*. Le paquet *Raoult’s Law*
du cas initial sert de support aux courants. Les scripts utilisent une
solubilité tabulée. Aucun paramètre binaire ajusté ne gouverne le calcul
du sel solide. Le modèle ne traite pas explicitement la dissociation ionique.

Les courants DWSIM emploient les unités SI. La conversion vers les calculs
horaires multiplie les kg/s par 3 600, retranche 273,15 aux kelvins et divise
les pascals par 1 000. Une fraction massique de sulfate de 0,40 correspond à
environ 0,0833 en fraction molaire avec les masses molaires de 132,14 et
18,015 g/mol.

Reproduction du calcul
-----------------------

#. Ouvrir une copie du fichier et examiner les scripts des blocs personnalisés avant le calcul.
#. Vérifier le courant 1 à 10 000 kg/h, 25 °C et 101,325 kPa absolus, puis le courant 112 à 120 °C.
#. Fixer 2 300 kg/h de vapeur pour le témoin ou 2 150 kg/h pour le scénario amélioré. Conserver les paramètres propres à chaque fichier.
#. Lancer le calcul stationnaire. Lire les variables de sortie des blocs DTB, notamment ``Cristaux_kg_h``, ``Evap_kg_h`` et ``Liqueur_kg_h``.
#. Comparer la somme des produits et la purge finale à :doc:`07_resultats`.

Le calcul enchaîne le répartiteur, les éventuels récupérateurs puis les DTB
dans l’ordre des effets. Les recirculations internes sont regroupées dans
les bilans nets. Il n’existe donc pas de boucle externe à converger dans cette
représentation. Une solution non saturée ou une masse d’eau résiduelle négative
invalide le scénario.

.. warning::

   Le contrôle du sel écrit sous la forme S − C − (S − C) dans le script
   amélioré donne zéro par construction. Le contrôle global du chapitre 7
   utilise la purge finale et la concentration de saturation à 40 °C.
   Un statut de calcul réussi ne garantit pas l’exactitude des propriétés du solide.

Fichiers natifs et contrôle de S3
----------------------------------

* :download:`S0 · Référence <../DWSIM/Sulfate_3_effets.dwxml>`
* :download:`S1 · Récupération thermique <../DWSIM/Sulfate_3_Effets_Optimise.dwxmz>`
* :download:`S3 · Modèle à recalculer <../DWSIM/Sulfate_3_Effets_S3_A_Recalculer.dwxmz>`
* :download:`Protocole de vérification <../GUI/CRYSTALOPT-360/DWSIM_S3_A_VERIFIER.md>`

Le fichier reçu avec la double extension .dwxmz.zip contient directement le XML
du modèle. Seule l’extension finale .zip a été retirée. Les entrées lues dans le XML
confirment 44/28/28 %, 67/42/39 °C, 0,32 mm/h et 2,382858 h.
La vapeur de 0,621111 kg/s correspond à 2 236 kg/h.

Ouvrir une copie, vérifier les unités et relancer le solveur. Contrôler les neuf
sorties du chapitre 7 pour les trois DTB puis enregistrer sous un autre nom avec
la version et la date. Écarter les résultats mémorisés avant ce recalcul.
