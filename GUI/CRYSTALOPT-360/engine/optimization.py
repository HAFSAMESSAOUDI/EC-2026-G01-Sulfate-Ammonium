"""Balayage déterministe contraint. Compromis énergie/rendement/Taille, pas optimum global continu."""
from dataclasses import replace
from .model import simulate, Infeasible, nominal, normalize

def optimize(p):
    base=simulate(p)
    # La granulométrie MSMPR est découplée du bilan thermique. Recherche de τ
    # à G constant ; vérifier séparément volume/hold-up dans une étude réelle.
    tau=max(.5,min(4.,p.target/(3.672060748*p.growth)))
    # Préchauffage cible et distribution explorés dans un domaine explicite.
    candidates=[]
    feasible=0; tested=0
    steam_min=max(500,p.steam*.72); steam_max=p.steam*1.12
    steam_values=sorted(set([round(steam_min+(steam_max-steam_min)*i/20,4) for i in range(21)]+[p.steam]))
    for steam in steam_values:
        for a in [.28,.32,.34,.36,.38,.4,.42,.44,*[p.splits[0]]]:
            for b in [.28,.30,.32,.34,.36,.38,*[p.splits[1]]]:
                c=1-a-b
                if not .20<=c<=.44:continue
                for factor in (.65,.85,1.):
                    pre=tuple(p.feed_temp+(max(p.feed_temp,min(t-1,max(p.feed_temp+15,t-23)))-p.feed_temp)*factor for t in p.temps)
                    trial=replace(p,steam=steam,splits=(a,b,c),recover=True,preheat=pre,tau=tau)
                    tested+=1
                    try:r=simulate(trial,False)
                    except Infeasible:continue
                    if r["yield_pct"]+1e-7<p.min_yield or r["mother"]<.10*p.feed:continue
                    feasible+=1
                    # plus petite énergie pour rendement minimal, cible D50 approximative.
                    candidates.append(r)
    # Inclure configuration choisie avec τ cible si faisable.
    rt=simulate(replace(p,tau=tau),False); tested+=1
    if rt["yield_pct"]>=p.min_yield and rt["mother"]>=.10*p.feed: candidates.append(rt); feasible+=1
    if not candidates:
        raise Infeasible("Aucun scénario respecte le rendement minimal dans le domaine exploré. Assouplir la contrainte ou vérifier les entrées.")
    ordered=sorted(candidates,key=lambda r:(r["energy"],-r["yield_pct"],r["d50_error"]))
    pareto=[]; ymax=-1
    for r in ordered:
        if r["yield_pct"]>ymax+1e-8:
            pareto.append(r);ymax=r["yield_pct"]
    best=simulate( normalize(ordered[0]["params"]))
    # Sous-échantillonnage de solutions faisables pour l'affichage ; tous les candidats servent à la sélection.
    step=max(1,len(ordered)//220)
    def point(r): return {k:r[k] for k in ("yield_pct","energy","crystals","steam","d50","params")}
    return dict(best=best,pareto=[point(r) for r in pareto],points=[point(r) for r in ordered[::step]],
       tested=tested,feasible=feasible,base=base,
       status="Recherche discrète : énergie minimale sous contraintes de rendement et purge ≥ 10 % du débit frais (hypothèse), τ ajusté à la cible D50.",
       limits="Purge minimale de 10 % choisie pour éviter une concentration extrême. Pas d'optimalité globale. τ/G non calibrés, volume et classification non dimensionnés.")

def sensitivity(p,param):
    from .model import asdict, normalize
    allowed={"steam":(.8,1.2),"feed":(.8,1.2),"concentration":(.8,1.15),"tau":(.5,1.5),"growth":(.5,1.5)}
    if param not in allowed:raise Infeasible("Paramètre non pris en charge.")
    lo,hi=allowed[param]; v=getattr(p,param); results=[]
    for j in range(25):
        x=v*(lo+(hi-lo)*j/24)
        try:r=simulate(replace(p,**{param:x}),False);results.append({"x":x,**{k:r[k] for k in ("energy","yield_pct","crystals","d50")},"valid":True})
        except Infeasible as e:results.append({"x":x,"valid":False,"error":str(e)})
    return results
