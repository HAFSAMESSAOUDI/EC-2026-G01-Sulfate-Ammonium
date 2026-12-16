Architecture et calcul Python
================================

Le script ``analyse.py`` à la racine importe le moteur de CRYSTALOPT 360 V3.
Il lit les sorties enregistrées dans les fichiers DWSIM S0, S1 et S3, puis produit
les tableaux et le jeu de données utilisé dans cette documentation.

Chaîne de calcul
------------------

.. csv-table::
   :header: "Fonction", "Responsabilité"

   "nominal et normalize", "Charger le cas et normaliser les valeurs d’entrée"
   "check et simulate", "Vérifier les contraintes et résoudre les trois effets en cascade"
   "solubility", "Calculer le rapport de saturation sel sur eau"
   "mass_cdf et quantile", "Passer de la distribution en masse aux diamètres caractéristiques"
   "sensitivity et optimize", "Explorer une variable puis classer les combinaisons admissibles"

Exemple depuis le dossier de l’application
--------------------------------------------

.. code-block:: python

   from engine.model import nominal, simulate
   from engine.optimization import optimize

   s1 = simulate(nominal("S1"))
   s3 = optimize(nominal("S3"))["best"]
   for cas in (s1, s3):
       print(cas["yield_pct"], cas["energy"], cas["d50"])
       for effet in cas["stages"]:
           print(effet["i"], effet["evap"], effet["crystals"], effet["mother"])

Le préréglage nominal de S3 initialise la recherche. La clé ``best``
contient le réglage retenu après exploration.

Distribution massique
-----------------------

Dans le MSMPR idéal, la croissance est indépendante de la taille. À forme et
densité constantes, la pondération en masse multiplie la densité en nombre
par un facteur proportionnel à :math:`L^3`. Avec :math:`z=L/(G\tau)`,

.. math::

   F_m(L)=1-e^{-z}(1+z+z^2/2+z^3/6),\qquad f_m(L)=\frac{z^3 e^{-z}}{6G\tau}.

Le moteur inverse la fonction cumulée par 75 itérations de dichotomie entre
0 et :math:`40G\tau`. La fraction cible vaut
:math:`100[F_m(1{,}2L_c)-F_m(0{,}8L_c)]`.
La classification interne du DTB reste à caractériser expérimentalement.

Serveur et API
---------------

``GET /api/bootstrap`` initialise l’écran. Les requêtes POST vers
``/api/scenario``, ``/api/simulate``, ``/api/sensitivity`` et ``/api/optimize``
chargent un cas, calculent un point, explorent une variable ou recherchent
un compromis. Une réponse 422 signale une entrée à corriger.
Exemple de consultation dans un deuxième terminal PowerShell.

.. code-block:: powershell

   Invoke-RestMethod http://127.0.0.1:8501/api/bootstrap

:download:`Bilans <../GUI/CRYSTALOPT-360/engine/model.py>` ·
:download:`Optimisation <../GUI/CRYSTALOPT-360/engine/optimization.py>` ·
:download:`Audit <../analyse.py>`
