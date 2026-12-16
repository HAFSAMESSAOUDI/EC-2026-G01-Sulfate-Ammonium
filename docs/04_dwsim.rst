Simulation du procédé avec DWSIM
=======================================

Quatre fichiers sont fournis, dont deux états de S3. Le cas initial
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
* :download:`S3 · Entrées avant calcul <../DWSIM/Sulfate_3_Effets_S3_A_Recalculer.dwxmz>`
* :download:`S3 · Sorties recalculées sous DWSIM 10.3.0 <../DWSIM/Sulfate_3_Effets_S3_Recalcule.dwxmz>`

Le fichier reçu avec la double extension .dwxmz.zip contient directement le XML
du modèle. Seule l’extension finale .zip a été retirée. Les entrées lues dans le XML
confirment 44/28/28 %, 67/42/39 °C, 0,32 mm/h et 2,382858 h.
La vapeur de 0,621111 kg/s correspond à 2 236 kg/h.

Recalcul de S3 du 16 décembre 2026
------------------------------------

Le fichier recalculé provient de la sauvegarde automatique DWSIM 10.3.0
de 22 h 53 min 05 s. Les trois DTB portent le statut ``Calculated = true``
à 22 h 35 min 10–11 s. Les variables d’entrée des sept blocs correspondent
au fichier initial. Le chemin local de sauvegarde a été retiré de la copie
diffusée. Les valeurs des objets de simulation sont conservées.

.. csv-table:: Sorties des blocs sous DWSIM
   :header: "Bloc","Cristaux (kg/h)","Vapeur (kg/h)","Liqueur (kg/h)","Puissance nette (kW)"

   DTB-1,1052.56,1923.24,1424.20,1322.40
   DTB-2,1262.68,1762.73,1198.79,1185.85
   DTB-3,1174.63,1685.79,1138.37,1114.61

Pour reproduire le calcul, ouvrir une copie du modèle initial, vérifier
les entrées, exécuter le solveur et enregistrer sous un nom distinct.
Le titre interne historique « A RECALCULER » reste visible dans la sauvegarde.
Consulter le statut des blocs et leurs sorties pour distinguer les deux états.
