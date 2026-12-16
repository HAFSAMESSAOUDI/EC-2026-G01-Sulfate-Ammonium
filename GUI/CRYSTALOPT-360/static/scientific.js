/* Scientific comparison, locally recorded DWSIM observations and printable summary.
   No automatic DWSIM execution or invented observations. */
const CASES=['S0','S1','S2','S3'];
const OBSERVATIONS_KEY='crystalopt-dwsim-observations-v3';
let observations={};
function axisLabel(key){return {steam:'Débit de vapeur fraîche (kg/h)',feed:'Débit frais (kg/h)',concentration:'Titre massique en sel (%)',tau:'Temps de séjour (h)',growth:'Croissance G (mm/h)'}[key]||'Paramètre étudié'}
function metricChange(newVal,baseVal){return 100*(newVal-baseVal)/baseVal}
function signNum(x,n=2){return (x>=0?'+':'')+f(x,n)}
function csvField(v){let s=String(v??'');if(/^[=+@\-]/.test(s)&&!/^[-+]?\d+(\.\d+)?$/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function saveCsv(name,rows){download(name,'\ufeff'+rows.map(r=>r.map(csvField).join(';')).join('\n'))}
function nominalScenarioTable(){
 return table('Comparaison S0–S3 · résultats Python',['Scénario','Alimentation kg/h','Cristaux kg/h','Rendement %','Énergie kWh/t','Vapeur kg/h','D50 indicatif mm'],CASES.filter(s=>state.scenarios[s]).map(s=>{let r=state.scenarios[s];return [s+' — '+N[s],f(r.params.feed,0),f(r.crystals),f(r.yield_pct),f(r.energy),f(r.steam),f(r.d50)]}));
}
function nominalConditionTable(){
 return table('Conditions opératoires nominales',['Cas','Vapeur kg/h','Répartition %','T des DTB °C','Cibles de préchauffage °C','Récupération','G mm/h','τ h'],CASES.map(s=>{let p=state.scenarios[s].params;return [s,f(p.steam,0),p.splits.map(x=>f(x*100,1)).join(' / '),p.temps.map(x=>f(x,0)).join(' / '),p.preheat.map(x=>f(x,0)).join(' / '),p.recover?'Oui':'Non',f(p.growth),f(p.tau,3)]}));
}
function renderSummary(){
 let b=state.scenarios.S0,r=state.scenarios.S3,active=state.result;if(!b||!r||!active)return;
 $('#summary-kpis').innerHTML=kpi('Récupération S3',f(r.yield_pct),'%',signNum(r.yield_pct-b.yield_pct)+' points vs S0','↗',true)+kpi('Énergie S3',f(r.energy),'kWh/t',signNum(metricChange(r.energy,b.energy))+' % vs S0','ϟ',true)+kpi('Production S3',f(r.crystals),'kg/h',signNum(metricChange(r.crystals,b.crystals))+' % vs S0','◇',true)+kpi('D50 indicatif S3',f(r.d50),'mm',signNum(metricChange(r.d50,b.d50))+' % vs S0 · MSMPR','⬡');
 $('#summary-scenarios').innerHTML=nominalScenarioTable();
 $('#summary-conditions').innerHTML=nominalConditionTable();
 $('#summary-active-label').textContent=N[state.scenario]+' — alimentation '+f(active.params.feed,0)+' kg/h, titre '+f(active.params.concentration*100,1)+' %';
 $('#summary-active-kpis').innerHTML=mainKpis(active);
 $('#summary-active-table').innerHTML=stageTable(active);
}
function validObsRecord(v){return !!v&&typeof v==='object'&&typeof v.source==='string'&&typeof v.values==='object'&&v.values!==null}
function loadObservations(){
 try{let data=JSON.parse(localStorage.getItem(OBSERVATIONS_KEY)||'{}');for(const s of CASES)if(validObsRecord(data[s]))observations[s]=data[s]}catch(e){observations={}}
}
function persistObservations(){try{localStorage.setItem(OBSERVATIONS_KEY,JSON.stringify(observations));return true}catch(e){return false}}
function getCase(){return $('#manual-case').value}
function fillManual(){
 let s=getCase(),p=state.scenarios[s]?.params,entry=observations[s];if(!p)return;
 $('#manual-source').value=entry?.source||'';
 $('#manual-conditions').innerHTML='<b>'+s+' — Conditions de reproduction :</b> '+f(p.feed,0)+' kg/h ; titre '+f(p.concentration*100,1)+' % ; vapeur '+f(p.steam,0)+' kg/h à '+f(p.steam_temp,0)+' °C ; DTB '+p.temps.map(x=>f(x,0)).join('/')+' °C ; répartition '+p.splits.map(x=>f(x*100,2)).join('/')+' % ; préchauffage '+p.preheat.map(x=>f(x,0)).join('/')+' °C ; récupération '+(p.recover?'oui':'non')+' ; τ='+f(p.tau,5)+' h.';
 $('#manual-fields').innerHTML=compareKeys.map(([k,label,unit])=>'<div class="field"><label for="obs-'+k+'">'+label+' ('+unit+')</label><input type="number" min="0" '+(k==='yield_pct'?'max="100" ':'')+'step="any" id="obs-'+k+'" placeholder="Non renseigné"></div>').join('');
 compareKeys.forEach(([k])=>{let v=entry?.values[k];$('#obs-'+k).value=typeof v==='number'&&Number.isFinite(v)?v:''});
 renderManual();
}
function renderManual(){
 let s=getCase(),r=state.scenarios[s];if(!r)return;let entry=observations[s],values=entry?.values||{};
 let rows=compareKeys.map(([k,label,unit])=>{let d=values[k],has=typeof d==='number'&&Number.isFinite(d),p=r[k],e=has&&d!==0?100*Math.abs(p-d)/Math.abs(d):null;return [label,unit,f(p,4),has?f(d,4):'—',has?(e!==null?f(e,5)+' %':f(Math.abs(p-d),4)+' '+unit+' (abs.)'):'—']});
 let n=compareKeys.filter(([k])=>typeof values[k]==='number'&&Number.isFinite(values[k])).length;
 $('#manual-results').innerHTML=table('Écarts constatés — '+s,['Indicateur','Unité','Python','DWSIM saisi','Écart'],rows);
 $('#manual-status').textContent=n?('Saisie utilisateur : '+n+'/'+compareKeys.length+' valeurs. Provenance déclarée : '+entry.source+' — non vérifiée automatiquement.'):('Aucun résultat DWSIM exécuté enregistré pour '+s+'. Les tirets signifient « non renseigné ».');
}
function exportCase(){
 let s=getCase(),r=state.scenarios[s];if(!r)return;let p=r.params;
 let rows=[['Cas',s],['Statut','Conditions Python nominales — reproduire dans DWSIM, aucune exécution automatique'],['Paramètre','Valeur','Unité'],
 ['Débit frais',p.feed,'kg/h'],['Titre en sel',p.concentration*100,'% massique'],['Température fraîche',p.feed_temp,'°C'],['Vapeur fraîche',p.steam,'kg/h'],['Température vapeur',p.steam_temp,'°C'],['Récupération',p.recover?'Oui':'Non',''],['BPE',p.bpe,'K'],['Efficacité',p.efficiency*100,'%'],['Cp solution',p.cp,'kJ/(kg K)'],['Cp eau',p.cp_water,'kJ/(kg K)'],['Pincement minimal',p.pinch,'K'],['G',p.growth,'mm/h'],['tau',p.tau,'h'],['D50 cible',p.target,'mm']];
 for(let i=0;i<3;i++){rows.push(['DTB '+(i+1)+' température',p.temps[i],'°C'],['DTB '+(i+1)+' répartition',p.splits[i]*100,'%'],['DTB '+(i+1)+' préchauffage cible',p.preheat[i],'°C'])}
 rows.push([],['Indicateur','Python','Unité']);compareKeys.forEach(([k,label,unit])=>rows.push([label,r[k],unit]));rows.push(['D50 (MSMPR indicatif)',r.d50,'mm']);
 saveCsv('CRYSTALOPT_conditions_'+s+'.csv',rows);
}
function exportObservations(){
 let rows=[['Cas','Indicateur','Unité','Python','DWSIM saisi','Écart relatif %','Écart absolu','Provenance déclarée','Statut']];
 for(let s of CASES){let r=state.scenarios[s],entry=observations[s];if(!r||!entry)continue;for(const [k,label,unit] of compareKeys){let d=entry.values[k];if(typeof d!=='number'||!Number.isFinite(d))continue;rows.push([s,label,unit,r[k],d,d===0?'':100*Math.abs(r[k]-d)/Math.abs(d),Math.abs(r[k]-d),entry.source,'Saisie utilisateur non vérifiée automatiquement'])}}
 if(rows.length===1){toast('Aucune valeur DWSIM enregistrée.');return}
 saveCsv('CRYSTALOPT_DWSIM_saisies.csv',rows);
}
function renderComparison(){
 $('#validation-scenarios').innerHTML=nominalScenarioTable();
 fillManual();
}
function initScientific(){
 loadObservations();
 $('#manual-case').onchange=fillManual;
 $('#manual-form').onsubmit=e=>{
  e.preventDefault();if(!state.result)return;let source=$('#manual-source').value.trim(),values={};
  for(let [k] of compareKeys){let el=$('#obs-'+k);if(el.value==='')continue;let n=Number(el.value);if(!el.checkValidity()||!Number.isFinite(n)){toast('Valeur DWSIM invalide.');return}values[k]=n}
  if(!Object.keys(values).length){toast('Saisis au moins une valeur DWSIM.');return}
  if(!source){toast('Indique la provenance du calcul DWSIM.');$('#manual-source').focus();return}
  observations[getCase()]={source,values};let saved=persistObservations();renderManual();toast(saved?'Comparaison enregistrée dans ce navigateur.':'Comparaison conservée pour cette session.');
 };
 $('#manual-clear').onclick=()=>{delete observations[getCase()];persistObservations();fillManual();toast('Saisie effacée pour ce cas.')};
 $('#manual-params').onclick=exportCase;
 $('#manual-export').onclick=exportObservations;
 $('#summary-print').onclick=()=>{if(!state.result)return;renderSummary();document.body.classList.add('print-report');window.print();document.body.classList.remove('print-report')};
 window.addEventListener('afterprint',()=>document.body.classList.remove('print-report'));
}
