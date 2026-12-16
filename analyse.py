"""Audit en lecture seule des résultats DWSIM, calcul direct par le moteur V3."""
import sys,csv,json,zipfile,xml.etree.ElementTree as ET
from pathlib import Path
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT/'GUI/CRYSTALOPT-360'))
from engine.model import simulate,nominal,mass_cdf
from engine.optimization import optimize,sensitivity
from dataclasses import replace
out=ROOT/'Resultats'
out.mkdir(exist_ok=True)
def save(file,rows):
    with (out/file).open('w',encoding='utf8',newline='') as f:
        csv.writer(f).writerows(rows)
def recorded(path):
    if path.suffix=='.dwxmz':
        with zipfile.ZipFile(path) as z:
            tree=ET.fromstring(z.read(next(n for n in z.namelist() if n.endswith('.xml'))))
    else:tree=ET.parse(path)
    stages=[]
    for obj in tree.find('SimulationObjects'):
        vals={e.get('Key'):float(e.get('Value')) for e in obj.findall('OutputVariables/Item')}
        if 'Cristaux_kg_h' in vals:
            if 'S3' in path.name:
                assert obj.findtext('Calculated') == 'true'
            stages.append(vals)
    assert sorted(s['effet'] for s in stages)==[1,2,3]
    return sorted(stages,key=lambda v:v['effet'])
opt=optimize(nominal('S3'))
cases={k:simulate(nominal(k)) for k in ['S0','S1','S2']}
cases['S3']=opt['best']
print('tested feasible pareto',opt['tested'],opt['feasible'],len(opt['pareto']))
print(cases['S3']['params'])
rows=[['Cas','DTB','Flux','DWSIM','Python','Écart absolu']]
for k,file in [('S0','Sulfate_3_effets.dwxml'),('S1','Sulfate_3_Effets_Optimise.dwxmz'),('S3','Sulfate_3_Effets_S3_Recalcule.dwxmz')]:
    for s,r in zip(cases[k]['stages'],recorded(ROOT/'DWSIM'/file)):
        for a,b in [('crystals','Cristaux_kg_h'),('evap','Evap_kg_h'),('mother','Liqueur_kg_h')]:
            diff=abs(s[a]-r[b])
            assert diff<.001
            rows.append([k,s['i'],a,r[b],s[a],diff])
save('comparaison.csv', [['scenario','grandeur','unite','valeur_DWSIM','valeur_Python','ecart_absolu','ecart_relatif_pct','reference_et_commentaire']]+[[k,f'DTB-{i} {a}','kg/h',x,y,d,100*float(d)/abs(x) if x else '', 'Sortie mémorisée'] for k,i,a,x,y,d in rows[1:]])
assert len(rows)==28
save('ecarts.csv',rows)
save('tableau_rapprochement.csv',[rows[0]]+[[k,i,a,f'{x:.4f}',f'{y:.4f}',f'{d:.2e}'] for k,i,a,x,y,d in rows[1:]])
streams=[['Flux','État','kg/h','Sel (%)','°C','kPa abs.']]
for s in cases['S1']['stages']:
    for tag,phase,key,x,temp in [('11','Vapeur','evap',0,s['tv']),('07','Liqueur','mother',100*s['mother_x'],s['T']),('10','Solide sec','crystals',100,s['T'])]:
        streams.append([str(s['i'])+tag,phase,round(s[key],2),round(x,3),temp,round(s['pressure'],2)])
save('courants.csv',streams)
(out/'scenarios.json').write_text(json.dumps(cases,indent=2),encoding='utf8')
keys='steam crystals yield_pct evap mother energy qrec economy d10 d50 d90 fraction_target'.split()
for k,v in cases.items():
    print(k,*[round(v[x],4) for x in keys])
    assert max(abs(v[x]) for x in ('mass_error','salt_error','energy_error'))<1e-6
save('indicateurs.csv',[['Cas']+keys]+[[k]+[v[x] for x in keys] for k,v in cases.items()])
save('effets.csv',[['Cas']+list(cases['S0']['stages'][0])]+[[k]+list(s.values()) for k,v in cases.items() for s in v['stages']])
save('pareto.csv',[['R (%)','Énergie (kWh/t)','Vapeur (kg/h)','Cristaux (kg/h)']]+[[round(x[j],4) for j in ['yield_pct','energy','steam','crystals']] for x in opt['pareto']])
sens=[['Variable','Valeur','R (%)','kWh/t','kg/h cristaux','D50 mm','Diagnostic']]
for key in ['steam','feed','concentration','growth','tau']:
    a=sensitivity(nominal('S1'),key)
    b=[s for s in a if s['valid']]
    print(key,len(b),[(round(s['x'],4),round(s['yield_pct'],2),round(s['energy'],2),round(s['d50'],2)) for s in [b[0],b[-1]]])
    for s in a:sens.append([key,s['x']]+[s.get(j,'') for j in ['yield_pct','energy','crystals','d50','error']])
save('sensibilite.csv',sens)
p=nominal('S1')
for name,q in [('partage',replace(nominal('S0'),splits=p.splits)),('recup',replace(p,steam=2300))]:
    v=simulate(q);print(name,v['yield_pct'],v['energy'])

