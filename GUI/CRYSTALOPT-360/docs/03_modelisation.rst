Modélisation mathématique et thermodynamique
============================================

Cette note établit le modèle stationnaire utilisé pour les trois cristalliseurs
DTB (Draft Tube Baffle) du groupe 01. Elle sert de base à la simulation
Python indépendante. La configuration est inspirée de la figure 1 de Koresawa
et al. (2004), mais les conditions numériques sont des hypothèses du groupe
et non les données expérimentales de leur usine.

:download:`Note complète de modélisation (PDF) <../reference/Modelisation_mathematique_sulfate_ammonium.pdf>`.

Périmètre et hypothèses
-----------------------

Solution binaire eau-sulfate d'ammonium, régime permanent, vapeur d'eau pure,
produit assimilé à du sel sec, séparation parfaite et liqueur mère saturée
en présence de cristaux. Les recyclages internes des DTB sont regroupés dans
des bilans nets. Les trois températures de solution sont 90, 65 et 40 °C.

.. list-table:: Conditions communes et variables opératoires
   :header-rows: 1
   :widths: 40 30 30

   * - Paramètre
     - Référence
     - Amélioré
   * - Débit frais et titre massique
     - 10 000 kg/h ; 40 %
     - Identiques
   * - Répartition
     - 1/3, 1/3, 1/3
     - 38 %, 34 %, 28 %
   * - Températures de préchauffage
     - 25, 25, 25 °C
     - 60, 50, 35 °C
   * - Vapeur fraîche à 120 °C
     - 2 300 kg/h
     - 2 150 kg/h

Hypothèses communes des scripts : BPE = 10 K ; efficacité de transfert
thermique 0,96 ; capacité thermique de la solution 3,1 kJ/(kg·K) ; capacité
thermique de l'eau 4,18 kJ/(kg·K). Les débits ci-dessous sont en kg/h,
les températures en °C et les puissances en kW ; DWSIM emploie kg/s,
K et Pa dans ses interfaces internes.

Bilans de matière
-----------------

Pour chaque effet :math:`i=1,2,3`, l'alimentation fraîche :math:`F_i` est
une fraction :math:`\alpha_i` du débit frais global :math:`F`.

.. math::

   F_i=\alpha_i F,\qquad \sum_i \alpha_i=1

.. math::
   :label: bilan_global

   F_i+M_{i-1}=V_i+M_i+C_i

:math:`M_i`, :math:`V_i` et :math:`C_i` désignent les débits de liqueur
mère, d'eau évaporée et de cristaux secs. On pose :math:`M_0=0`.
Le titre :math:`x` est une fraction massique de sel. Le débit de sel entrant
:math:`S_i` et le débit d'eau résiduelle :math:`W_i` valent :

.. math::

   S_i=F_ix_F+M_{i-1}x_{i-1},\qquad W_i=F_i+M_{i-1}-S_i-V_i

La solubilité :math:`s^*(T)` est exprimée en kg de sel par kg d'eau,
et non en fraction massique. Source : Fertilizers Europe (2015), tableau V.

.. list-table:: Données de solubilité
   :header-rows: 1

   * - T (°C)
     - 20
     - 40
     - 60
     - 80
     - 100
   * - s* (kg sel/kg eau)
     - 0,754
     - 0,812
     - 0,874
     - 0,941
     - 1,033

Interpolation linéaire entre deux températures tabulées :

.. math::

   s^*(T)=s_a+\frac{s_b-s_a}{T_b-T_a}(T-T_a),\qquad x^*=\frac{s^*}{1+s^*}

.. math::

   C_i=\max(0,S_i-W_i s^*(T_i)),\qquad
   M_i=W_i+S_i-C_i,\qquad x_i=\frac{S_i-C_i}{M_i}

Exiger une masse d'eau résiduelle positive, une évaporation positive
et, pour reproduire les scénarios DWSIM, une cristallisation positive
dans chaque effet. La cristallisation est calculée par bilan et
solubilité, sans équilibre ionique solide-liquide rigoureux. Les coefficients
d'activité et les effets des impuretés ne sont pas modélisés.

Bilans d'énergie et pression
----------------------------

:math:`T_i` est la température de solution, :math:`T_{v,i}`
la température de vapeur, :math:`P_i` la pression absolue en Pa.
Le modèle utilise l'élévation de température d'ébullition BPE supposée
constante et une relation d'Antoine pour l'eau :

.. math::

   T_{v,i}=T_i-\mathrm{BPE},\qquad
   P_i=133.322\,10^{8.07131-1730.63/(233.426+T_{v,i})}

L'approximation de chaleur latente dans les scripts est, en kJ/kg :

.. math::

   \lambda(T)=2501-2.36T

Ces relations sont reprises de l'implémentation DWSIM et ne sont pas
attribuées à Koresawa. La pression d'eau est évaluée à 80, 55 et 30 °C
et la chaleur latente constitue une approximation à comparer aux tables vapeur.
Le débit de vapeur chauffante :math:`H_i` à température :math:`T_{h,i}`
vaut le débit externe pour le premier effet, puis le débit évaporé de
l'effet précédent pour les suivants; sa température évolue en conséquence.

.. math::

   H_1=H_{\mathrm{ext}},\qquad H_i=V_{i-1}\quad(i=2,3)

.. math::

   Q_i=\frac{\eta_{th} H_i\lambda(T_{h,i})}{3600}

.. math::

   Q_{sens,i}=\frac{c_p[F_i(T_i-T_{f,i})+
     M_{i-1}(T_i-T_{i-1})]}{3600}

:math:`Q_i` est la puissance latente nette, :math:`Q_{sens,i}` la
puissance sensible des entrées (kW), :math:`T_{f,i}` la température
de la solution fraîche à l'entrée du DTB. Le second terme est nul au
premier effet. Il peut être négatif quand la liqueur entrante est plus chaude
que l'effet. Le débit d'eau évaporée est déduit de :

.. math::

   V_i=\frac{3600(Q_i-Q_{sens,i})}{\lambda(T_{v,i})}

Les chaleurs de dissolution et de cristallisation sont négligées; le
pompage et le vide ne sont pas intégrés à la puissance thermique.

Récupération des condensats
---------------------------

Le condensat chaud (entrée du récupérateur à :math:`T_{c,in,i}=T_{h,i}-1`)
préchauffe la solution fraîche initialement à :math:`T_0=25\,^\circ C`.
La chaleur latente reste destinée au DTB; la chaleur sensible récupérée
n'est pas comptée deux fois.

.. math::

   Q_{rec,i}=\frac{F_i c_p(T_{f,i}-T_0)}{3600},\qquad
   T_{c,out,i}=T_{c,in,i}-\frac{3600Q_{rec,i}}{H_i c_{p,w}}

.. math::

   \min(T_{c,in,i}-T_{f,i},T_{c,out,i}-T_0)\geq 10\,\mathrm{K}

La règle de préchauffage du script impose simultanément la cible et les
deux pincements thermiques :

.. math::

   T_{f,i}=\min\left(T_{cible,i},\ T_{c,in,i}-10,\
   T_0+\frac{H_i c_{p,w}(T_{c,in,i}-T_0-10)}{F_i c_p}\right)

Le scénario amélioré récupère 211,83 kW de chaleur sensible.
Il ne constitue pas une preuve d'optimalité globale et ne dimensionne
pas les échangeurs.

Granulométrie : article et approximation MSMPR
-----------------------------------------------

Koresawa et al. (2004), équation 2, emploient le bilan de population
stationnaire suivant :

.. math::

   \mathcal{V}\frac{d(Gn)}{d\ell}
     =\sum_{in}q_{in}n_{in}-\sum_{out}q_{out}n_{out}

:math:`\ell` est la taille de particule (m), :math:`n(\ell)` la
densité de population (nombre/m4), :math:`G` la croissance (m/s),
:math:`\mathcal{V}` le volume de suspension (m3) et :math:`q` le débit
volumique (m3/s). La condition à l'origine est :math:`n(0)=B/G`.
Les lois cinétiques de l'article (équations 5 et 6) sont :

.. math::

   B=k_rG^a M_T^b,\qquad G=k_g(\Delta c)^g

:math:`B` est la vitesse de nucléation (nombre/m3/s),
:math:`M_T` la concentration de solides dans la suspension (kg/m3),
:math:`\Delta c` la sursaturation sur une base de concentration
cohérente. Les exposants a et b correspondent à i et j dans l'article.
Les unités des coefficients dépendent des exposants et de la convention
de concentration. Ils doivent être calibrés; l'article indique notamment
l'absence de valeurs fiables pour les paramètres de croissance du système.
Le modèle DTB complet y comprend la classification et la dissolution des
fines, avec R, Z et tailles de coupure.

Pour le modèle indicatif MSMPR idéal (mélange parfait, alimentation
sans cristaux, croissance indépendante de la taille, sortie non classée,
sans agglomération ni rupture) :

.. math::

   \tau=\mathcal{V}/q,\qquad n(\ell)=\frac{B}{G}e^{-\ell/(G\tau)}

Avec une pondération massique proportionnelle au cube de la taille :

.. math::

   F_m(\ell)=1-e^{-z}(1+z+z^2/2+z^3/6),\qquad z=\ell/(G\tau)

.. math::

   F_m(D_{50})=0.5\quad\Longrightarrow\quad D_{50}=3.67206G\tau

G = 0,32 mm/h et :math:`\tau=2` h sont supposés; le D50 massique
indicatif est de 2,35 mm dans les deux cas. La médiane massique n'est
pas la taille moyenne. La granulométrie n'est pas optimisée à ce stade.
Une sursaturation cinétique distincte de l'équilibre de solubilité est
nécessaire pour prédire G; les paramètres de nucléation et de croissance
doivent être identifiés indépendamment.

Indicateurs et calcul de contrôle
---------------------------------

.. math::

   Y=100\frac{\sum_i C_i}{Fx_F},\qquad
   Q_{ext}=\frac{H_{ext}\lambda(120)}{3600},\qquad
   E_{sp}=\frac{Q_{ext}}{\sum_i C_i/1000}

Y représente la récupération du sel frais en %, E_sp l'énergie latente
externe brute en kWh/t de cristaux secs.

.. math::

   Eco=\frac{\sum_i V_i}{H_{ext}}

Eco désigne l'économie de vapeur en kg d'eau évaporée/kg de vapeur fraîche.

Exemple DTB-1 amélioré : 3 800 kg/h de solution fraîche préchauffée à 60 °C,
1 520 kg/h de sel, 2 150 kg/h de vapeur de chauffage; Q net = 1 271,54 kW,
Q sensible = 98,17 kW, eau évaporée = 1 826,89 kg/h. La solubilité interpolée
à 90 °C vaut 0,987 kg/kg d'eau. On obtient 1 072,78 kg/h de cristaux
secs et 900,33 kg/h de liqueur.

.. list-table:: Références documentées des deux scénarios DWSIM
   :header-rows: 1

   * - Indicateur
     - Référence
     - Amélioré
   * - Cristaux secs (kg/h)
     - 3 024,26
     - 3 267,93
   * - Récupération sel (%)
     - 75,61
     - 81,70
   * - Énergie spécifique (kWh/t)
     - 468,52
     - 405,31
   * - D50 (mm, indicatif)
     - 2,35
     - 2,35

Le contrôle global du scénario amélioré donne 10 000 kg/h = 3 267,93 kg/h
de cristaux + 5 098,44 kg/h d'eau évaporée + 1 633,63 kg/h de liqueur.
L'énergie spécifique est celle de la vapeur externe brute, non la
consommation totale d'usine. La récupération du sel n'est pas la proportion
de cristaux grossiers étudiée par Koresawa.

Validation et perspectives
---------------------------

L'algorithme Python calcule les trois effets séquentiellement,
rejeter les scénarios infaisables, vérifier les bilans matière, sel et énergie,
puis comparer les indicateurs. Pour une référence non nulle :

.. math::

   \varepsilon_X=100\frac{|X_{Python}-X_{DWSIM}|}{|X_{DWSIM}|}

Pour une référence nulle, utiliser l'écart absolu avec son unité. Un accord
entre implémentations ne prouve pas la validité industrielle. La validation
indépendante des cinétiques et de la BPE ainsi que l'étude de sensibilité
restent à conduire.

Sources
-------

* Koresawa, E., Nakamura, M., Wibowo, C., O'Young, L. (2004).
  *Increasing Productivity of Ammonium Sulfate Crystallization Plant via
  Particle Size Distribution Modeling*. Figure 1, équations 2, 5, 6 et
  figure 3. DOI : https://doi.org/10.11491/apcche.2004.0.196.0.
* Fertilizers Europe (2015). *Guidance for the Storage, Handling and
  Transportation of Solid Mineral Fertilizers*, section 5.2, tableau V,
  p. 23. https://www.fertilizerseurope.com/wp-content/uploads/2007/08/Final-version-Storage-handling-and-transport-of-solid-fertilizers-18112015.pdf
* Groupe 01, fichiers DWSIM et notes de calcul du dépôt :
  `dossier DWSIM <https://github.com/HAFSAMESSAOUDI/EC-2026-G01-Sulfate-Ammonium/tree/main/DWSIM>`_.
  Les bilans classiques de conservation sont établis dans cette note.
  Les hypothèses des scripts ne sont pas des données de l'article.
