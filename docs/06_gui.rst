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
