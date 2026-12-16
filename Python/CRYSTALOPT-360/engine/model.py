"""Calculs stationnaires indépendants des scripts DWSIM, avec unités kg/h, °C, kW.
Le modèle de PSD MSMPR est indicatif, non calibré. Aucun package externe requis.
"""
from dataclasses import dataclass, asdict, replace
import math

SOLUBILITY=((20,.754),(40,.812),(60,.874),(80,.941),(100,1.033))
DWSIM={
    "S3":{"crystals":3489.87,"yield_pct":87.25,"energy":394.71,"steam":2236,"evap":5371.76,"mother":1138.37,"d50":2.80},
    "S0":{"crystals":3024.26,"yield_pct":75.61,"energy":468.52,"steam":2300,"evap":4798.35,"mother":2177.39,"d50":2.35},
    "S1":{"crystals":3267.93,"yield_pct":81.70,"energy":405.31,"steam":2150,"evap":5098.44,"mother":1633.63,"d50":2.35},
}
SCENARIO_NAMES={"S0":"Référence","S1":"Énergie optimisée","S2":"Granulométrie cible","S3":"Multicritère"}
class Infeasible(ValueError): pass

@dataclass(frozen=True)
class Params:
    feed:float=10000
    concentration:float=.4
    feed_temp:float=25
    steam:float=2300
    steam_temp:float=120
    temps:tuple=(90,65,40)
    splits:tuple=(1/3,1/3,1/3)
    preheat:tuple=(25,25,25)
    recover:bool=False
    bpe:float=10
    efficiency:float=.96
    cp:float=3.1
    cp_water:float=4.18
    pinch:float=10
    growth:float=.32
    tau:float=2
    target:float=2.8
    min_yield:float=75.61

def nominal(s="S0",target=2.8):
    p=Params(target=target)
    if s in ("S1","S3"): p=replace(p,steam=2150,splits=(.38,.34,.28),preheat=(60,50,35),recover=True)
    if s in ("S2","S3"): p=replace(p,tau=max(.5,min(4.,target/(3.672060748*.32))))
    return p

def normalize(data):
    fields=asdict(Params()); fields.update({k:v for k,v in (data or {}).items() if k in fields})
    for k in ("temps","splits","preheat"):
        if not isinstance(fields[k],(list,tuple)) or len(fields[k])!=3: raise Infeasible(k+": 3 valeurs requises.")
        fields[k]=tuple(float(x) for x in fields[k])
    for k in fields:
        if k not in ("temps","splits","preheat","recover"): fields[k]=float(fields[k])
    return Params(**fields)

def solubility(t):
    for (a,x),(b,y) in zip(SOLUBILITY,SOLUBILITY[1:]):
        if a<=t<=b:return x+(y-x)*(t-a)/(b-a)
    raise Infeasible("Température de solution hors domaine de solubilité (20–100 °C).")

def latent(t): return 2501-2.36*t
def pressure(t): return 133.322*10**(8.07131-1730.63/(233.426+t))/1000
def mass_cdf(d, scale):
    z=max(0,d/scale)
    if z>100: return 1.
    return 1-math.exp(-z)*(1+z+z*z/2+z*z*z/6)
def quantile(q,scale):
    lo,hi=0.,40*scale
    for _ in range(75):
        mid=(lo+hi)/2
        if mass_cdf(mid,scale)<q: lo=mid
        else: hi=mid
    return (lo+hi)/2

def check(p):
    values=[getattr(p,k) for k in asdict(p) if k not in ("temps","splits","preheat","recover")]+list(p.temps)+list(p.splits)+list(p.preheat)
    if not all(math.isfinite(x) for x in values): raise Infeasible("Toute valeur doit être finie.")
    if p.feed<=0 or p.steam<=0 or not 0<p.concentration<1: raise Infeasible("Débits positifs et fraction massique entre 0 et 1.")
    if min(p.splits)<=0 or abs(sum(p.splits)-1)>1e-6: raise Infeasible("Les fractions doivent être positives et totaliser 100 %.")
    if not 0<p.efficiency<=1 or min(p.cp,p.cp_water,p.pinch,p.growth,p.tau)<=0 or p.bpe<0: raise Infeasible("Vérifier les paramètres thermiques et cinétiques.")
    if not (0<=p.feed_temp<=100 and 100<=p.steam_temp<=150):raise Infeasible("Températures d'alimentation hors plage du modèle.")
    if not (p.temps[0]>p.temps[1]>p.temps[2]): raise Infeasible("Les températures des DTB doivent être décroissantes.")
    for t in p.temps:
        if not 20<=t<=100 or not 1<=t-p.bpe<=100:raise Infeasible("Température DTB ou vapeur hors domaine Antoine / solubilité.")
    if p.target<=0 or not 0<=p.min_yield<=100: raise Infeasible("Cible granulométrique et rendement minimal invalides.")

def simulate(p, include_psd=True):
    check(p)
    mother=0.; mother_salt=0.; prior_temp=p.feed_temp
    heating=p.steam; heating_temp=p.steam_temp
    stages=[]
    for i,(fraction,t,cible) in enumerate(zip(p.splits,p.temps,p.preheat),1):
        if heating_temp<=t: raise Infeasible(f"DTB {i} : vapeur chauffante pas assez chaude.")
        f=p.feed*fraction
        tc_in=heating_temp-1; tf=p.feed_temp; rec=0.; pin=None
        if p.recover:
            if tc_in < p.feed_temp+p.pinch: raise Infeasible(f"E-10{i} : pincement impossible.")
            tf=min(cible,tc_in-p.pinch,p.feed_temp+heating*p.cp_water*(tc_in-p.feed_temp-p.pinch)/(f*p.cp))
            if tf < p.feed_temp-1e-9: raise Infeasible(f"E-10{i} : cible de préchauffage trop basse.")
            rec=f*p.cp*(tf-p.feed_temp)/3600
        tc_out=tc_in-rec*3600/(heating*p.cp_water)
        if p.recover:pin=min(tc_in-tf,tc_out-p.feed_temp)
        if pin is not None and pin<p.pinch-1e-6:raise Infeasible(f"E-10{i} : pincement non respecté.")
        if tf>t+1e-6: raise Infeasible(f"DTB {i} : préchauffage supérieur à température DTB.")
        salt=f*p.concentration+mother_salt
        gross=heating*latent(heating_temp)/3600
        q=gross*p.efficiency
        tv=t-p.bpe
        sens=p.cp*(f*(t-tf)+mother*(t-prior_temp))/3600
        evap=3600*(q-sens)/latent(tv)
        water=f+mother-salt-evap
        if evap<=0 or water<=0: raise Infeasible(f"DTB {i} : évaporation ou eau résiduelle non positive.")
        s=solubility(t); crystals=max(0,salt-water*s)
        if crystals<=0: raise Infeasible(f"DTB {i} : pas de cristallisation avec ces conditions.")
        m_salt=salt-crystals; m=water+m_salt
        stages.append(dict(i=i,feed=f,feed_temp=tf,T=t,tv=tv,pressure=pressure(tv),heating=heating,heating_temp=heating_temp,
            condensate=heating,cond_in=tc_in,cond_out=tc_out,evap=evap,crystals=crystals,mother=m,mother_salt=m_salt,mother_x=m_salt/m,
            saturation=s,water=water,q=q,gross=gross,sensible=sens,recovered=rec,pinch=pin,latent_loss=gross-q,
            mass_error=f+mother-evap-crystals-m,salt_error=salt-crystals-m_salt,
            energy_error=q-sens-evap*latent(tv)/3600))
        mother,mother_salt,prior_temp,heating,heating_temp=m,m_salt,t,evap,tv
    c=sum(x["crystals"] for x in stages)
    v=sum(x["evap"] for x in stages)
    qext=p.steam*latent(p.steam_temp)/3600
    sc=p.growth*p.tau
    d50=quantile(.5,sc) if include_psd else 3.672060748*sc
    result=dict(params=asdict(p),stages=stages,crystals=c,yield_pct=100*c/(p.feed*p.concentration),
      energy=qext/(c/1000),steam=p.steam,evap=v,mother=mother,mother_salt=mother_salt,
      qext=qext,qrec=sum(x["recovered"] for x in stages),economy=v/p.steam,
      d50=d50,mass_error=p.feed-v-c-mother,salt_error=p.feed*p.concentration-c-mother_salt,
      energy_error=max(abs(x["energy_error"]) for x in stages),d50_error=abs(d50-p.target),
      size_quality="Indicative – MSMPR idéal, G et τ non calibrés")
    if include_psd:
        result["d10"]=quantile(.1,sc);result["d90"]=quantile(.9,sc)
        max_d=max(8,result["d90"]*1.65)
        result["psd"]=[dict(d=d,cumulative=100*mass_cdf(d,sc),density=100*(d/sc)**3*math.exp(-d/sc)/(6*sc)) for d in [max_d*j/100 for j in range(101)]]
        result["fraction_target"]=100*(mass_cdf(p.target*1.2,sc)-mass_cdf(p.target*.8,sc))
    return result
