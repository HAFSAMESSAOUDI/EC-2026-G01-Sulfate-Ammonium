# Calculs Python · Groupe 01

Le [moteur autonome](CRYSTALOPT-360/engine/) reproduit le code du [simulateur](../GUI/CRYSTALOPT-360/engine/). Python 3.10 ou ultérieur suffit pour les bilans. Depuis la racine du dépôt, exécuter les commandes suivantes.

~~~powershell
python analyse.py
python -m pip install matplotlib==3.10.8
python Resultats/graphiques.py
~~~

Le script `analyse.py` lit les sorties DWSIM enregistrées de S0, S1 et S3 et régénère [les tableaux](../Resultats/). S2 est un calcul Python. Les trois débits étudiés par effet sont la production de cristaux, la vapeur et la liqueur en kg/h. Le seuil de comparaison vaut 0,001 kg/h. L’accord numérique des bilans ne valide pas expérimentalement le modèle de taille.

Pour tester la version livrée, ouvrir `GUI/CRYSTALOPT-360` et exécuter `python -m unittest discover -s tests -v`. Les références embarquées correspondent aux paramètres nominaux. Une modification de l’alimentation impose un nouveau calcul DWSIM avant toute comparaison.

[Équations](../docs/03_modelisation.rst) · [Méthodes numériques](../docs/05_python.rst) · [Reproduction](../docs/11_reproductibilite.rst)
