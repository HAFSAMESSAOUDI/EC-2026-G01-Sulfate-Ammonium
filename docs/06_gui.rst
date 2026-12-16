Guide de CRYSTALOPT 360 V3
==============================

Sous Windows, ouvrir ``GUI/CRYSTALOPT-360/LANCER.bat`` ou suivre :doc:`11_reproductibilite`.
Garder le terminal ouvert puis accéder à `l’application locale <http://127.0.0.1:8501/>`_.

Parcours de démonstration
---------------------------

#. **Accueil et Vue d’ensemble.** Choisir S1 puis relever production, récupération, énergie spécifique et D50.
#. **Simulation.** Vérifier 10 000 kg/h à 25 °C, 40 % massique, 2 150 kg/h de vapeur et un partage de 38/34/28 %. Respecter les unités des champs.
#. **Jumeau 3D.** Sélectionner E-101 puis DTB-1. Suivre le préchauffage de F1, la vapeur 111 et la liqueur 107 vers le deuxième effet. Repérer les cristaux 110, 210 et 310. L’animation illustre les flux stationnaires sans résoudre les trajectoires individuelles.
#. **Bilan énergétique.** Relever 211,83 kW récupérés en S1. Le préchauffage intègre déjà ce gain. Le soustraire une deuxième fois fausserait le bilan.
#. **Granulométrie.** Comparer S0 et S2. Lire la médiane puis soustraire les fractions cumulées à 2,24 et 3,36 mm.
#. **Sensibilité.** Revenir à S1, faire varier la vapeur puis le séjour. Examiner les essais rejetés.
#. **Optimisation.** Lancer la recherche sur les données nominales. Comparer le point retenu au front de Pareto du chapitre 8.
#. **Validation DWSIM.** Saisir les valeurs du même scénario et documenter leur provenance. Vérifier la date des données conservées par le navigateur.
#. **Synthèse & export et Documentation.** Exporter le CSV et imprimer la synthèse. Archiver les entrées et la version avec les résultats.

Lecture des trois effets
-------------------------

Le sélecteur utilise les données archivées. Le serveur est nécessaire pour de nouveaux calculs.

.. raw:: html

   <div class="explore"></div>

**Exercice.** Passer de S1 à 12 000 kg/h à vapeur constante.
La récupération prévue descend à 64,45 % car la chaleur disponible par kilogramme
de solution diminue. Revenir à S1 avant de changer une autre variable.


Plages et diagnostics
----------------------

Les débits en kg/h doivent être positifs et le titre en sel strictement compris
entre 0 et 100 %. Dans le moteur, saisir 0,40 pour 40 %. La température de la
solution entrante doit rester entre 0 et 100 °C, celle de la vapeur fraîche
entre 100 et 150 °C. Les trois températures de solution décroissent de façon
stricte dans le domaine de 20 à 100 °C.

Un défaut de pincement invite à revoir le préchauffage et la température des
condensats. Une absence de cristallisation impose de comparer la teneur au seuil
de saturation. Une quantité d’eau résiduelle négative indique une évaporation
excessive. Conserver les points rejetés dans le journal de sensibilité.

:download:`Télécharger l’application V3 pour VS Code <../GUI/CRYSTALOPT-360-V3.zip>`.
GitHub Pages héberge le rapport statique. Les calculs interactifs nécessitent
le serveur local ou un hébergement Python distinct.


Démonstration complémentaire : scénario S3
-----------------------------------------

Le scénario S3 nominal est disponible au démarrage de la V3. Dans Simulation,
choisir S3 et contrôler une alimentation de 10 000 kg/h à 25 °C et 40 % de sel,
une vapeur de 2 236 kg/h à 120 °C, des DTB à 90/65/40 °C, une répartition
44/28/28 %, des cibles de préchauffage 67/42/39 °C et la récupération activée.
Les paramètres de croissance et de séjour sont G = 0,32 mm/h et τ = 2,382858 h.
Le rendement minimal vaut 75,61 % et la purge minimale de la recherche est
10 % du débit frais. La recherche discrète nominale examine 3 907 candidats,
dont 1 010 satisfont les contraintes. Une nouvelle recherche sur des entrées
modifiées peut produire une autre solution.

Les sorties attendues sont 3 489,87 kg/h de cristaux, un rendement de 87,25 %,
394,71 kWh/t de cristaux secs, 5 371,76 kg/h d'eau évaporée, une purge de
1 138,37 kg/h, 233,88 kW de chaleur récupérée et un D50 indicatif de 2,80 mm.
Comparer aux résultats de S0 et exporter les données dans Synthèse & export.

La V3 conserve les références S0/S1 préchargées ; les résultats DWSIM de S3
recalculés le 16 décembre 2026 sont documentés dans :doc:`04_dwsim` et
:doc:`07_resultats`. Les saisir manuellement dans Validation DWSIM avec
leur provenance, en distinguant les flux enregistrés et les indicateurs
reconstruits à partir des bilans. La concordance numérique ne démontre
pas une validation industrielle indépendante.

Captures de l’interface V3
--------------------------

Les captures suivantes, fournies par le groupe, illustrent l'interface
avec le cas de référence S0. Elles ne constituent pas des résultats S3.

.. figure:: _static/gui-01-accueil.webp
   :width: 100%
   :alt: Accueil académique de CRYSTALOPT 360.

   Couverture du projet et accès au formulaire de simulation.

.. figure:: _static/gui-02-vue-ensemble.webp
   :width: 100%
   :alt: Vue d’ensemble du scénario S0.

   Vue d’ensemble : sélection des quatre scénarios nominaux et accès aux fonctions de simulation.

.. figure:: _static/gui-03-jumeau-3d.webp
   :width: 100%
   :alt: Jumeau 3D du scénario S0 avec DTB-1 sélectionné.

   Le jumeau conceptuel montre les trois DTB et les flux ; le panneau affiche les résultats du DTB-1 (S0).

.. figure:: _static/gui-04-simulation.webp
   :width: 100%
   :alt: Formulaire et résultats de simulation S0.

   Conditions de référence et résultats de S0 : rendement de 75,61 % et énergie spécifique de 468,52 kWh/t.

.. figure:: _static/gui-05-granulometrie.webp
   :width: 100%
   :alt: Distribution granulométrique théorique de S0.

   D10, D50, D90 et fraction dans la cible : résultats indicatifs du modèle MSMPR, non mesurés.

.. figure:: _static/gui-06-comparaison.webp
   :width: 100%
   :alt: Page de comparaison scientifique.

   Comparaison méthodologique entre l’article de Koresawa et le modèle du groupe ; la saisie des observations DWSIM est accessible plus bas.

