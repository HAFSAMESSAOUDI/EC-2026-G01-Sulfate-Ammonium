Références et provenance des données
=========================================

Sources scientifiques
-----------------------

#. Koresawa, E., Nakamura, M., Wibowo, C. et O’Young, L. (2004).
   *Increasing Productivity of Ammonium Sulfate Crystallization Plant via Particle Size Distribution Modeling*.
   APCCHE 2004. `DOI 10.11491/apcche.2004.0.196.0 <https://doi.org/10.11491/apcche.2004.0.196.0>`_.
   La figure 1 inspire les trois effets. Le bilan de population motive l’étude
   des tailles. Les débits retenus dans notre simulation sont des hypothèses.
#. Fertilizers Europe (2015). *Guidance for the Storage, Handling and Transportation of Solid Mineral Fertilizers*.
   Section 5.2, tableau V, p. 23. `Table de solubilité <https://www.fertilizerseurope.com/wp-content/uploads/2007/08/Final-version-Storage-handling-and-transport-of-solid-fertilizers-18112015.pdf>`_.
   Les valeurs utilisées sont comprises entre 20 et 100 °C.

Sources de calcul
------------------

* Groupe 01, REDDADI Oumnia et CHOUMAIS Hanae. `Dépôt du projet <https://github.com/HAFSAMESSAOUDI/EC-2026-G01-Sulfate-Ammonium>`_.
  Les deux fichiers natifs sont fournis dans le dossier DWSIM de l’archive.
* Les coefficients d’Antoine et les approximations thermiques viennent
  des scripts intégrés. La capacité thermique, l’efficacité de 96 %,
  l’élévation de 10 K et la croissance de 0,32 mm/h sont des hypothèses
  à tester. Les courbes sont calculées par le programme fourni.
* Documentation générée avec `Sphinx <https://www.sphinx-doc.org/>`_ 9.1.0.
  Les vues interactives utilisent les données calculées par CRYSTALOPT 360 V3.


:download:`Article de Koresawa et al. fourni avec le projet <../DWSIM/2004_196.pdf>`.
