Simulation Python et comparaison scientifique
===============================================

Groupe 01 : REDDADI Oumnia et CHOUMAIS Hanae. Encadrante : Pr. MESSAOUDI HAFSA.

Objectif et architecture
------------------------

CRYSTALOPT 360 est une interface web locale servie par Python standard.
Le moteur indépendant calcule les bilans stationnaires des trois effets,
la solubilité interpolée, la récupération de chaleur et la distribution
massique indicative MSMPR. L'interface affiche les résultats, les flux
conceptuels en 3D, les études de sensibilité et un balayage multicritère.
Le rendu 3D n'est pas un calcul CFD.

Scénarios nominaux
-------------------

.. list-table::
   :header-rows: 1

   * - Scénario
     - Cristaux (kg/h)
     - Rendement (%)
     - Énergie (kWh/t)
     - D50 indicatif (mm)
   * - S0 Référence
     - 3024,26
     - 75,61
     - 468,52
     - 2,35
   * - S1 Récupération thermique
     - 3267,93
     - 81,70
     - 405,31
     - 2,35
   * - S2 Taille cible
     - 3024,26
     - 75,61
     - 468,52
     - 2,80
   * - S3 Multicritère
     - 3489,87
     - 87,25
     - 394,71
     - 2,80

Résultats calculés par Python, et non données de l'article. S3 est
le minimum d'énergie spécifique parmi les solutions testées, sous
contrainte de rendement et hypothèse de purge minimale de 10 %.
Le temps de séjour est ajusté séparément vers D50 cible. L'optimalité
globale et la faisabilité du volume ne sont pas démontrées.

Comparaison à la littérature et à DWSIM
----------------------------------------

Koresawa et al. (2004) étudient des DTB à plusieurs effets avec bilans
matière/énergie et calcul de population lié aux cinétiques. Le tableau 1
indique une sensibilité de la taille moyenne au débit de vapeur fraîche
(0,283). Notre D50 demeure constant à G et tau constants : le modèle
simplifié ne couple pas les bilans à la cinétique. L'objectif de taille
et le rendement de récupération du sel sont des indicateurs distincts.
Les conditions S0--S3 sont des hypothèses du groupe.

Les références nominales S0/S1 sont des valeurs arrondies documentées
dans la note de modélisation. L'application ne lance pas DWSIM.
La page Comparaison permet de saisir les résultats d'une exécution
réelle de S0, S1, S2, S3 et de conserver leur provenance. Aucun résultat
DWSIM manquant n'est remplacé par une prédiction Python.

.. math::

   e_X=100\frac{|X_{Python}-X_{DWSIM}|}{|X_{DWSIM}|}

Si la valeur de référence est nulle, utiliser l'écart absolu avec son unité.
Comparer strictement aux mêmes conditions, mêmes hypothèses et unités.
Les deux implémentations partagent des hypothèses : leur accord ne valide
pas la thermodynamique industrielle ni la cinétique granulométrique.
Le recalcul de S3 sous DWSIM 10.3.0 fournit neuf débits concordants
avec Python. Le chapitre 7 du rapport Sphinx détaille les écarts. La V3
initiale conserve son propre protocole de saisie manuelle. Le D50 reste
une estimation MSMPR sans validation expérimentale.

Utilisation et reproductibilité
--------------------------------

Depuis le dossier autonome CRYSTALOPT-360 :

.. code-block:: bash

   python -m unittest discover -s tests -v
   python app.py

La GUI se lance sur http://127.0.0.1:8501. La page Synthèse permet
l'impression ou l'enregistrement PDF ; les résultats et comparaisons
sont exportables en CSV. L'hébergement public nécessite un service
Python dynamique, distinct du déploiement de Sphinx.

Références
-----------

* Koresawa et al. (2004), https://doi.org/10.11491/apcche.2004.0.196.0
  (figure 1 et tableau 1).
* Note mathématique et cas DWSIM du groupe 01.
