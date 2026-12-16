Reproduction, tests et livraison
==================================

Cloner le dépôt. Construire le site avec les commandes ci-dessous. Ouvrir le dossier contenant ``analyse.py`` dans VS Code.
La version HTML est consultable directement dans ``docs/_build/html/index.html``.
Les équations MathJax nécessitent un accès Internet. La note PDF reste locale.

Lancer la V3
--------------

Dans PowerShell, avec Python 3.10 ou ultérieur, exécuter les commandes suivantes.

.. code-block:: powershell

   cd GUI/CRYSTALOPT-360
   python -m unittest discover -s tests -v
   python app.py

Ouvrir `CRYSTALOPT 360 <http://127.0.0.1:8501/>`_. Pour arrêter, taper Ctrl+C.
Si le port est occupé, utiliser ``python app.py --port 8502`` puis adapter l’adresse.
Le moteur utilise la bibliothèque standard. Les 12 tests doivent réussir.

Reconstruire le rapport
-------------------------

Depuis la racine, utiliser Python 3.12 ou ultérieur pour Sphinx 9.1.
La première installation des dépendances nécessite Internet.

.. code-block:: powershell

   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r docs/requirements.txt
   .\.venv\Scripts\python.exe analyse.py
   .\.venv\Scripts\python.exe -m sphinx -E -n -W -b html docs docs/_build/html

Le script vérifie les résidus globaux de masse, de sel et d’énergie à 10⁻⁶
dans les unités du moteur et compare 18 sorties à 0,001 kg/h près.
En cas d’échec, contrôler les entrées et versions avant de changer les tolérances.
Les tableaux commentés correspondent au cas nominal. Après modification du moteur,
réviser les commentaires et les chiffres fixes avec les fichiers de ``Resultats``.

Traçabilité
-------------

Conserver séparément les trois modèles natifs, le CSV exporté et la date de calcul.
Le dossier ``docs`` à la racine est la source du rapport. Les notes dans
``GUI/CRYSTALOPT-360/docs`` appartiennent à l’application originale.


Contributions et version étudiée
---------------------------------

Le point de départ est le commit `68a46c77 <https://github.com/HAFSAMESSAOUDI/EC-2026-G01-Sulfate-Ammonium/commit/68a46c77e626f461f4c3e18c40880a0c55225e25>`_.
Le journal Git attribue à REDDADI Oumnia le dépôt du modèle initial et de
l’article, à CHOUMAIS Hanae la récupération thermique, la note mathématique,
le moteur V3 et son interface. Cette synthèse rassemble les deux contributions.
Pour identifier la révision exacte du rapport, conserver la sortie de ``git rev-parse HEAD``
avec les résultats. Les fichiers de calcul correspondent au modèle de la V3.
