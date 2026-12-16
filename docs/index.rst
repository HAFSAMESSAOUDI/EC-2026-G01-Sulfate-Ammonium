CRYSTALOPT 360 · Groupe 01
=====================================

**Conception et optimisation d’une unité d’évaporation-cristallisation du sulfate d’ammonium : rendement, énergie et granulométrie des cristaux**

Faculté des Sciences et Techniques de Settat · Année 2026–2027

**Réalisé par** REDDADI Oumnia et CHOUMAIS Hanae

**Encadré par** MESSAOUDI Hafsa

.. important::

   **Décision de conception.** À 10 t/h, S1 limite la vapeur à 2 150 kg/h.
   S3 demande 86 kg/h de plus et produit 222 kg/h supplémentaires selon Python.
   La consommation spécifique descend à 394,71 kWh/t. Le recalcul DWSIM de S3 confirme les neuf débits Python au seuil de 0,001 kg/h.

:doc:`06_gui` · :doc:`07_resultats` · :doc:`08_optimisation` · :doc:`11_reproductibilite`

.. raw:: html

   <div class="explore"></div>

.. figure:: _static/pfd.svg
   :width: 100%
   :alt: Trois effets à alimentation répartie avec préchauffage et cascade de vapeur.

   Configuration améliorée. Les trois lignes de production partagent la chaleur de la vapeur fraîche.

Pour examiner les chiffres, consulter :doc:`07_resultats`. Pour relancer les calculs, suivre :doc:`11_reproductibilite`.

.. toctree::
   :maxdepth: 1
   :caption: Étude du procédé

   01_contexte
   02_procede_pfd
   03_modelisation
   04_dwsim
   05_python
   crystalopt360
   06_gui
   07_resultats
   08_optimisation
   09_conclusion
   10_references
   11_reproductibilite

`Dépôt source <https://github.com/HAFSAMESSAOUDI/EC-2026-G01-Sulfate-Ammonium>`_ ·
`Catalogue du module <https://github.com/HAFSAMESSAOUDI/Evaporation-Cristallisation-2026>`_
