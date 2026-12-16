'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const N={S0:'Référence',S1:'Énergie optimisée',S2:'Taille cible',S3:'Multicritère',CUSTOM:'Personnalisé'};
const SHORT={S0:'S0',S1:'S1',S2:'S2',S3:'S3',CUSTOM:'Perso.'};
const f=(v,n=2)=>v==null?'—':Number(v).toLocaleString('fr-FR',{minimumFractionDigits:n,maximumFractionDigits:n});
const safe=v=>String(v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
let state={scenarios:{},dwsim:{},scenario:'S1',page:'home',result:null,opt:null,sens:null,sensKey:null,busy:false,equip:'DTB-1'};
let hero,plant;
function toast(s){let e=$('#toast');e.textContent=s;e.classList.remove('hidden');clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.classList.add('hidden'),3400)}
function error(s,e=$('#global-error')){e.textContent=s;e.classList.toggle('hidden',!s)}
function busy(b,msg='Calcul en cours…'){state.busy=b;$('#model-status').innerHTML='<i></i> '+(b?safe(msg):'Moteur opérationnel');$('#model-status').classList.remove('error');$$('#home-sim-run,#simulate-run,#params-form button[type=submit],#sens-run,#opt-run,#apply-grain').forEach(el=>el.disabled=b);}
async function api(path,data){let resp=await fetch(path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{});let obj=await resp.json();if(!resp.ok||obj.error)throw Error(obj.error||'Erreur réseau');return obj}
async function task(fn,fail=$('#global-error')){if(state.busy)return;busy(true);error('',fail);try{await fn()}catch(e){error(e.message,fail);toast('Calcul non effectué : vérifier les conditions.')}finally{busy(false)}}
function kpi(title,value,unit,note,icon,good=false){return '<div class="kpi"><div class="kpi-top"><span class="kpi-title">'+title+'</span><span class="kpi-icon">'+icon+'</span></div><div class="kpi-value">'+value+'<small>'+unit+'</small></div><div class="kpi-note '+(good?'good':'')+'">'+note+'</div></div>'}
function delta(r,key,relative=false){let b=state.scenarios.S0?.[key];if(b==null)return '';let v=relative?(r[key]-b)/b*100:r[key]-b;return (v>=0?'+':'')+f(v,2)+(relative?' %':' pts')+' vs S0'}
function mainKpis(r){return kpi('Rendement de récupération',f(r.yield_pct),'%',delta(r,'yield_pct'),'↗',r.yield_pct>=state.scenarios.S0.yield_pct)+kpi('Énergie spécifique',f(r.energy),'kWh/t',delta(r,'energy',true),'ϟ',r.energy<=state.scenarios.S0.energy)+kpi('Cristaux secs produits',f(r.crystals,1),'kg/h',delta(r,'crystals',true),'◇',r.crystals>=state.scenarios.S0.crystals)+kpi('D50 massique indicatif',f(r.d50),'mm','MSMPR · non calibré','⬡')}
function row(label,value){return '<div class="mini-row"><span>'+label+'</span><b>'+value+'</b></div>'}
function table(title,headers,rows){return '<h3>'+title+'</h3><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
function scenarioList(){return ['S0','S1','S2','S3',...(state.scenarios.CUSTOM?['CUSTOM']:[])].filter(s=>state.scenarios[s])}
function bars(id,key,unit){let ids=scenarioList();chart($(id),{type:'bar',categories:ids.map(x=>SHORT[x]),series:[{label:unit,data:ids.map((s,i)=>({x:i,y:state.scenarios[s][key]}))}],yMin:0})}
// Un seul formulaire et un seul état de calcul : accueil et simulation partagent
// les mêmes éléments DOM (et leurs événements). Toutes les autres pages sont inchangées.
function moveSharedPanels(page){
  const bar=$('.scenario-bar'),panel=$('.simulation-grid');
  const barSlot=$(page==='home'?'#home-scenario-slot':'#workspace-scenario-slot');
  if(bar.parentElement!==barSlot)barSlot.appendChild(bar);
  if(page==='home'||page==='simulation'){
    const simSlot=$(page==='home'?'#home-sim-slot':'#workspace-sim-slot');
    if(panel.parentElement!==simSlot)simSlot.appendChild(panel);
  }
}
function show(page){state.page=page;moveSharedPanels(page);$$('.page').forEach(p=>p.classList.toggle('active',p.id===page));$$('.nav').forEach(n=>n.classList.toggle('active',n.dataset.page===page));$('#crumb').textContent=$('.nav[data-page="'+page+'"]').textContent.trim().replace(/^[^\p{L}]+/u,'');$('#sidebar').classList.remove('open');window.scrollTo({top:0,behavior:'instant'});render();if(page==='sensitivity'&&state.result&&!state.sens)runSensitivity()}
function setScenario(s){if(!state.scenarios[s])return;state.scenario=s;state.result=state.scenarios[s];state.sens=null;state.sensKey=null;$('#scenario-name').textContent=N[s];$$('#scenarios button').forEach(e=>e.classList.toggle('active',e.dataset.scenario===s));if(plant)plant.setRecover(state.result.params.recover);fillForm();render();$('#model-status').innerHTML='<i></i> Moteur opérationnel';error('')}
function custom(r,source='Simulation personnalisée'){state.scenarios.CUSTOM=r;$('#scenarios button[data-scenario=CUSTOM]').disabled=false;setScenario('CUSTOM');toast(source)}
function render(){
 let r=state.result;if(!r)return;
 if(state.page==='dashboard'){
  $('#kpis').innerHTML=mainKpis(r);
  bars('#chart-production','crystals','Cristaux secs');bars('#chart-energy','energy','Énergie spécifique');
  $('#effect-summary').innerHTML=r.stages.map(s=>'<div class="effect-card"><div class="effect-top"><h3>DTB-'+s.i+'</h3><span class="chip purple">Effet '+s.i+'</span></div><div class="effect-temp">'+f(s.T,0)+' °C</div>'+row('Cristaux secs',f(s.crystals)+' kg/h')+row('Vapeur produite',f(s.evap)+' kg/h')+row('Liqueur mère',f(s.mother)+' kg/h')+row('Pression abs.',f(s.pressure)+' kPa')+'</div>').join('')
 }else if(state.page==='process'){ $('#scene-model').textContent=SHORT[state.scenario]+' · '+N[state.scenario];plant.setRecover(r.params.recover);equipment(state.equip);$('#process-table').innerHTML=stageTable(r); }
 else if(state.page==='simulation'||state.page==='home'){ $('#sim-out').innerHTML='<h3>Résultats du scénario</h3><p>'+N[state.scenario]+'</p><div class="sim-out-grid">'+mainKpis(r)+'</div>';$('#sim-balance').innerHTML='<div class="card-head"><h3>Fermeture des bilans</h3><span class="balance-good">✓ Fermés numériquement</span></div>'+row('Erreur matière',f(Math.abs(r.mass_error),8)+' kg/h')+row('Erreur sel',f(Math.abs(r.salt_error),8)+' kg/h')+row('Erreur énergie maximale',f(r.energy_error,8)+' kW')+row('Évaporation',f(r.evap)+' kg/h')+row('Purge finale',f(r.mother)+' kg/h')+row('Chaleur récupérée',f(r.qrec)+' kW');$('#sim-table').innerHTML=stageTable(r);}
 else if(state.page==='energy')renderEnergy(r)
 else if(state.page==='granulometry')renderGrain(r)
 else if(state.page==='sensitivity')renderSensitivity()
 else if(state.page==='optimization')renderOpt()
 else if(state.page==='validation'){renderValidation();renderComparison()}
 else if(state.page==='summary')renderSummary()
}
function stageTable(r){return table('Grandeurs par effet',['Effet','Solution °C','P abs. kPa','Alim. kg/h','Vapeur kg/h','Cristaux kg/h','Liqueur kg/h','Q net kW'],r.stages.map(x=>['DTB-'+x.i,f(x.T,0),f(x.pressure),f(x.feed),f(x.evap),f(x.crystals),f(x.mother),f(x.q)]))}
function equipDetails(id){
 let r=state.result;if(!r)return null;
 let i=Number((id.match(/\d+$/)||['1'])[0]);if(id.startsWith('E-10'))i=Number(id.slice(-1));i=Math.min(3,Math.max(i,1));let s=r.stages[i-1];
 let rows=[],name=id,desc='';
 if(id.startsWith('DTB')){name='DTB-'+i;desc='Cristalliseur Draft Tube Baffle';rows=[['Température',f(s.T,1)+' °C'],['Pression absolue',f(s.pressure)+' kPa'],['Alimentation fraîche',f(s.feed)+' kg/h'],['Vapeur produite',f(s.evap)+' kg/h'],['Cristaux secs',f(s.crystals)+' kg/h'],['Liqueur mère',f(s.mother)+' kg/h'],['Puissance nette',f(s.q)+' kW'],['D50 indicatif',f(r.d50)+' mm']]}
 else if(id.startsWith('E-')){desc='Récupérateur thermique';rows=[['Entrée solution',f(r.params.feed_temp,1)+' °C'],['Sortie solution',f(s.feed_temp,1)+' °C'],['Condensat entrée',f(s.cond_in,1)+' °C'],['Condensat sortie',f(s.cond_out,1)+' °C'],['Chaleur récupérée',f(s.recovered)+' kW'],['Pincement',f(s.pinch)+' K']]}
 else if(id==='FEED'){name='Alimentation';desc='Solution fraîche';rows=[['Débit',f(r.params.feed)+' kg/h'],['Titre massique',f(r.params.concentration*100)+' %'],['Température',f(r.params.feed_temp,1)+' °C'],['Sel entrant',f(r.params.feed*r.params.concentration)+' kg/h']]}
 else if(id==='STEAM'){name='Vapeur fraîche';desc='Chauffage externe';rows=[['Débit',f(r.steam)+' kg/h'],['Température',f(r.params.steam_temp,1)+' °C'],['Puissance brute',f(r.qext)+' kW']]}
 else if(id.startsWith('F')){name='Solution F'+i;desc='Alimentation du DTB';rows=[['Débit',f(s.feed)+' kg/h'],['Température entrée DTB',f(s.feed_temp,1)+' °C'],['Titre massique',f(r.params.concentration*100)+' %']]}
 else if(id.startsWith('V')){name='Vapeur V'+i;desc=i===3?'Vapeur finale':'Chauffage effet suivant';rows=[['Débit',f(s.evap)+' kg/h'],['Température',f(s.tv,1)+' °C'],['Pression abs.',f(s.pressure)+' kPa']]}
 else if(id.startsWith('M')){name=i===3?'Purge finale':'Liqueur M'+i;desc='Liqueur mère';rows=[['Débit',f(s.mother)+' kg/h'],['Titre massique',f(s.mother_x*100)+' %'],['Température',f(s.T,1)+' °C']]}
 else if(id.startsWith('K')){name='Condensat K'+i;desc='Circuit chauffant';rows=[['Débit',f(s.condensate)+' kg/h'],['Température sortie',f(s.cond_out,1)+' °C'],['Chaleur récupérée',f(s.recovered)+' kW']]}
 else if(id.startsWith('C')){name='Cristaux C'+i;desc='Produit sec théorique';rows=[['Débit',f(s.crystals)+' kg/h'],['Température',f(s.T,1)+' °C'],['D50 indicatif',f(r.d50)+' mm']]}
 if(!rows.length)return null;return {name,desc,rows}
}
function equipment(id){let e=equipDetails(id);if(!e||(!state.result.params.recover&&id.startsWith('E-'))){id='DTB-1';e=equipDetails(id)}state.equip=id;plant?.setSelected(id);$('#equipment-panel').innerHTML='<div class="equip-header"><span class="chip purple">DONNÉES DE SIMULATION</span><h3>'+e.name+'</h3><p>'+e.desc+'</p></div><div class="equip-status"><span class="balance-good">● Calculé par Python</span></div><div class="equip-select">'+[1,2,3].map(i=>'<button data-equipment="DTB-'+i+'" class="'+(id==='DTB-'+i?'active':'')+'">DTB-'+i+'</button>').join('')+(state.result.params.recover?[1,2,3].map(i=>'<button data-equipment="E-10'+i+'" class="'+(id==='E-10'+i?'active':'')+'">E-10'+i+'</button>').join(''):'')+'</div>'+e.rows.map(x=>row(...x)).join('');$$('[data-equipment]').forEach(b=>b.onclick=()=>equipment(b.dataset.equipment))}
function hoverEquip(id,pos){let el=$('#scene-tooltip');let e=id?equipDetails(id):null;if(!e){el.classList.add('hidden');return}el.innerHTML='<b>'+e.name+'</b>'+e.rows.slice(0,4).map(x=>'<span>'+x[0]+' : <strong>'+x[1]+'</strong></span>').join('');el.classList.remove('hidden');let w=$('#plant3d').clientWidth,h=$('#plant3d').clientHeight;el.style.left=Math.max(5,Math.min(w-el.offsetWidth-5,pos.x+14))+'px';el.style.top=Math.max(40,Math.min(h-el.offsetHeight-8,pos.y+10))+'px'}
const fields={feed:['Débit frais (kg/h)',1000,50000,100],concentration:['Titre en sel (%)',5,60,.1],feed_temp:['Température fraîche (°C)',0,95,1],steam:['Vapeur fraîche (kg/h)',100,15000,25],steam_temp:['Température vapeur (°C)',100,150,1],growth:['Croissance G (mm/h)',.01,2,.01],tau:['Temps de séjour τ (h)',.1,10,.1],target:['D50 cible (mm)',.1,10,.1],min_yield:['Rendement minimal (%)',0,100,.1],bpe:['BPE (K)',0,30,.1],efficiency:['Efficacité thermique (%)',10,100,.1],cp:['Cp solution (kJ/kg·K)',1,6,.1],cp_water:['Cp eau (kJ/kg·K)',3,5,.01],pinch:['Pincement min. (K)',1,40,1]};
function field(key,opts){let [label,min,max,step]=opts;return '<div class="field"><label for="p-'+key+'">'+label+'</label><input id="p-'+key+'" name="'+key+'" type="number" min="'+min+'" max="'+max+'" step="any" required></div>'}
function createForm(){
 $('#input-feed').innerHTML=['feed','concentration','feed_temp','steam','steam_temp'].map(k=>field(k,fields[k])).join('');
 $('#input-thermal').innerHTML=['growth','tau','target','min_yield'].map(k=>field(k,fields[k])).join('');
 $('#input-advanced').innerHTML=['bpe','efficiency','cp','cp_water','pinch'].map(k=>field(k,fields[k])).join('');
 $('#input-stages').innerHTML=[0,1,2].map(i=>'<div class="stage-input"><b>DTB '+(i+1)+'</b>'+field('T'+i,['T solution °C',20,100,1])+field('A'+i,['Fraction %',.01,100,.01])+field('H'+i,['Préchauff. °C',0,100,1])+'</div>').join('');
 [0,1,2].forEach(i=>$('#p-A'+i).addEventListener('input',updateSplit));$('#recover').addEventListener('change',()=>[0,1,2].forEach(i=>$('#p-H'+i).disabled=!$('#recover').checked))
}
function updateSplit(){let a=[0,1,2].map(i=>Number($('#p-A'+i).value)),sum=a.reduce((a,b)=>a+b,0);$('#split-total').textContent=f(sum,2)+' %';$('#split-total').style.color=Math.abs(sum-100)>.002?'#c45675':'#6f9e89';$$('#split-bar i').forEach((el,i)=>el.style.width=(sum?a[i]/sum*100:0)+'%')}
function fillForm(){if(!state.result)return;let p=state.result.params;for(let k in fields){$('#p-'+k).value=(k==='concentration'||k==='efficiency')?p[k]*100:p[k]};for(let i=0;i<3;i++){$('#p-T'+i).value=p.temps[i];$('#p-A'+i).value=Number((p.splits[i]*100).toFixed(6));$('#p-H'+i).value=p.preheat[i];$('#p-H'+i).disabled=!p.recover}$('#recover').checked=p.recover;updateSplit();$('#opt-yield').value=p.min_yield;$('#opt-target').value=p.target}
function readForm(){
 let form=$('#params-form');if(!form.reportValidity())throw Error('Vérifier les valeurs des champs.');let p={};
 for(let k in fields)p[k]=Number($('#p-'+k).value);p.concentration/=100;p.efficiency/=100;
 p.temps=[0,1,2].map(i=>Number($('#p-T'+i).value));p.splits=[0,1,2].map(i=>Number($('#p-A'+i).value)/100);let sum=p.splits.reduce((a,b)=>a+b,0);if(Math.abs(sum-1)>1e-6)throw Error('La répartition doit totaliser 100 %.');p.splits=p.splits.map(v=>v/sum);p.preheat=[0,1,2].map(i=>Number($('#p-H'+i).value));p.recover=$('#recover').checked;return p
}
async function runSimulation(){await task(async()=>{let r=await api('/api/simulate',{params:readForm()});custom(r)},$('#form-error'))}
function renderEnergy(r){
 $('#energy-kpis').innerHTML=kpi('Puissance externe brute',f(r.qext),'kW','Chaleur latente vapeur fraîche','ϟ')+kpi('Chaleur récupérée',f(r.qrec),'kW','Condensats · chaleur sensible','♨')+kpi('Énergie spécifique',f(r.energy),'kWh/t',delta(r,'energy',true),'↘',true)+kpi('Économie vapeur',f(r.economy),'kg/kg','Eau évaporée / vapeur fraîche','∿');
 chart($('#chart-heat'),{type:'bar',categories:['DTB 1','DTB 2','DTB 3'],series:[{label:'Q nette',color:PALETTE[0],data:r.stages.map((s,i)=>({x:i,y:s.q}))},{label:'Récupérée',color:PALETTE[2],data:r.stages.map((s,i)=>({x:i,y:s.recovered}))},{label:'Pertes',color:PALETTE[1],data:r.stages.map((s,i)=>({x:i,y:s.latent_loss}))}]});
 bars('#chart-eco','economy','Économie de vapeur');
 $('#energy-table').innerHTML=table('Récupération thermique',['Effet','T vapeur °C','T préchauff. °C','Q brute kW','Q sensible kW','Q récup. kW','Pincement K'],r.stages.map(s=>['E-10'+s.i,f(s.heating_temp,1),f(s.feed_temp,1),f(s.gross),f(s.sensible),f(s.recovered),f(s.pinch)]))
}
function renderGrain(r){
 $('#grain-kpis').innerHTML=kpi('D10 massique',f(r.d10),'mm','10 % de masse en dessous','◇')+kpi('D50 massique',f(r.d50),'mm','Médiane indicative','⬡')+kpi('D90 massique',f(r.d90),'mm','90 % de masse en dessous','♢')+kpi('Fraction dans la cible',f(r.fraction_target),'%','Intervalle ±20 % de la cible','◎');
 let base=state.scenarios.S0;let ser=[{label:'Scénario actif',data:r.psd.map(p=>({x:p.d,y:p.cumulative})),color:PALETTE[1]},{label:'S0',data:base.psd.map(p=>({x:p.d,y:p.cumulative})),color:PALETTE[0]}];chart($('#chart-psd'),{type:'line',series:ser,xMin:0,yMin:0,yMax:100,xLabel:'mm'});chart($('#chart-density'),{type:'line',series:[{label:'Scénario actif',data:r.psd.map(p=>({x:p.d,y:p.density})),color:PALETTE[2]},{label:'S0',data:base.psd.map(p=>({x:p.d,y:p.density})),color:PALETTE[0]}],xMin:0,yMin:0,xLabel:'mm'});
 $('#grain-controls').innerHTML=[['G','Vitesse G (mm/h)',.05,1,.01,r.params.growth],['tau','Séjour τ (h)',.5,4,.05,r.params.tau],['target','D50 cible (mm)',.5,5,.05,r.params.target]].map(([id,label,min,max,step,value])=>'<div class="range-field"><label for="g-'+id+'">'+label+'</label><strong id="g-'+id+'-value">'+f(value)+'</strong><input id="g-'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></div>').join('');
 function update(){for(let id of ['G','tau','target'])$('#g-'+id+'-value').textContent=f(Number($('#g-'+id).value));let d=3.672060748*Number($('#g-G').value)*Number($('#g-tau').value);$('#grain-preview').innerHTML='<p>D50 théorique : <strong>'+f(d)+' mm</strong> · Écart à la cible : '+f(Math.abs(d-Number($('#g-target').value)))+' mm</p>'}
 $$('#grain-controls input').forEach(e=>e.oninput=update);update();
}
async function runSensitivity(){await task(async()=>{state.sensKey=$('#sens-param').value;state.sens=await api('/api/sensitivity',{params:state.result.params,param:state.sensKey});renderSensitivity()})}
function renderSensitivity(){if(!state.sens){$('#sens-status').textContent='Lancer un balayage pour le nouveau scénario.';for(const id of ['#sens-y','#sens-e','#sens-c','#sens-d']){let c=$(id);c.getContext('2d').clearRect(0,0,c.width,c.height)}return;}let ok=state.sens.filter(x=>x.valid).length;$('#sens-status').textContent=ok+' / '+state.sens.length+' simulations faisables. Les autres points sont masqués ; les variations de G et τ ne changent pas les bilans thermiques dans ce modèle.';for(let [id,key] of [['#sens-y','yield_pct'],['#sens-e','energy'],['#sens-c','crystals'],['#sens-d','d50']])chart($(id),{type:'line',series:[{label:'Scénario actif',data:state.sens.map(p=>({x:state.sensKey==='concentration'?p.x*100:p.x,y:p.valid?p[key]:null})),dots:true}],yMin:0,yMax:key==='yield_pct'?100:undefined,xLabel:axisLabel(state.sensKey),yLabel:({'yield_pct':'Rendement (%)','energy':'Énergie (kWh/t)','crystals':'Production (kg/h)','d50':'D50 (mm)'})[key]})}
async function runOpt(){await task(async()=>{let p={...state.result.params,target:Number($('#opt-target').value),min_yield:Number($('#opt-yield').value)};if(!Number.isFinite(p.target)||p.target<=0||!Number.isFinite(p.min_yield)||p.min_yield<0||p.min_yield>100)throw Error('Cible ou rendement invalide.');state.opt=await api('/api/optimize',{params:p});renderOpt();toast('Recherche terminée : '+state.opt.feasible+' solutions faisables')})}
function renderOpt(){let o=state.opt;if(!o)return;let r=o.best;$('#opt-kpis').innerHTML=kpi('Candidats explorés',f(o.tested,0),'','Balayage discret','▦')+kpi('Candidats faisables',f(o.feasible,0),'','Contraintes de procédé','✓')+kpi('Énergie sélectionnée',f(r.energy),'kWh/t','Minimum dans le balayage','ϟ',true)+kpi('Rendement sélectionné',f(r.yield_pct),'%','D50 indicatif '+f(r.d50)+' mm','↗',true);
 let data=o.points.map(p=>({x:p.yield_pct,y:p.energy}));let front=o.pareto.map(p=>({x:p.yield_pct,y:p.energy}));chart($('#chart-pareto'),{type:'scatter',xMin:Math.max(0,Math.min(...data.map(p=>p.x))-2),yMin:Math.max(0,Math.min(...data.map(p=>p.y))-10),series:[{label:'Faisables',color:'#cab5e7',data,alpha:.65,radius:3},{label:'Pareto',color:'#e091b9',data:front,connect:true,radius:5},{label:'Sélection',color:'#75bdb0',data:[{x:r.yield_pct,y:r.energy}],radius:6}],xLabel:'Rendement %'});
 $('#opt-result').innerHTML='<div class="card-head"><div><h3>Meilleur candidat testé</h3><p>'+safe(o.status)+'</p></div><span class="chip mint">Faisable</span></div>'+row('Vapeur fraîche',f(r.steam)+' kg/h')+row('Répartition',r.params.splits.map(a=>f(a*100,1)).join(' / ')+' %')+row('Séjour τ',f(r.params.tau)+' h')+row('Chaleur récupérée',f(r.qrec)+' kW')+row('Purge finale',f(r.mother)+' kg/h')+row('D50 indicatif',f(r.d50)+' mm')+'<button class="btn primary full" id="apply-opt">Appliquer au simulateur</button>';$('#apply-opt').onclick=()=>{custom(r,'Candidat sélectionné et appliqué');show('simulation')};
 $('#opt-table').innerHTML=table('Solutions non dominées (balayage)',['Rendement %','Énergie kWh/t','Cristaux kg/h','Vapeur kg/h','D50 mm'],o.pareto.slice(0,30).map(p=>[f(p.yield_pct),f(p.energy),f(p.crystals),f(p.steam),f(p.d50)]))
}
let compareKeys=[['crystals','Cristaux secs','kg/h'],['yield_pct','Rendement','%'],['energy','Énergie spécifique','kWh/t'],['steam','Vapeur fraîche','kg/h'],['evap','Eau évaporée','kg/h'],['mother','Purge','kg/h']];
function validationRows(){let rows=[];for(let s of ['S0','S1','S3'])for(let [key,label,unit] of compareKeys){let d=state.dwsim[s][key],p=state.scenarios[s][key],e=d?Math.abs(p-d)/Math.abs(d)*100:Math.abs(p-d);rows.push({scenario:s,label,unit,d,p,e})}return rows}
function renderValidation(){
 if (!state.flows) return;
 const labels={crystals:'Cristaux',evap:'Vapeur',mother:'Liqueur'};
 const flowRows=state.flows.map(r=>{
   const [dtb,kind]=r.grandeur.split(' ');
   return [r.scenario,dtb,labels[kind],f(+r.valeur_DWSIM,4),f(+r.valeur_Python,4),Number(r.ecart_absolu).toExponential(2)];
 });
 $('#flow-table').innerHTML=table('Débits nominaux archivés · kg/h',
   ['Cas','Effet','Flux','DWSIM','Python','Écart absolu'],flowRows);
 let rows=validationRows(),max=Math.max(...rows.map(r=>r.e));$('#validation-kpis').innerHTML=kpi('Cas documentés','3','','S0 · S1 · S3 recalculé','⇄')+kpi('Écart aux références',f(max,4),'%','Écart aux nombres DWSIM arrondis','✓',true)+kpi('Débits comparés',String(state.flows.length),'','9 par scénario','✓',true)+kpi('Granulométrie','Indicative','','Non validée en usine','◇');
 for(let [id,key] of [['#valid-crystal','crystals'],['#valid-energy','energy']])chart($(id),{type:'bar',categories:['S0','S1','S3'],series:[{label:'DWSIM',data:['S0','S1','S3'].map((s,i)=>({x:i,y:state.dwsim[s][key]})),color:PALETTE[0]},{label:'Python',data:['S0','S1','S3'].map((s,i)=>({x:i,y:state.scenarios[s][key]})),color:PALETTE[2]}]});
 $('#validation-table').innerHTML=table('Écarts aux références nominales enregistrées',['Scénario','Indicateur','Unité','DWSIM','Python','Écart relatif %'],rows.map(r=>[r.scenario,r.label,r.unit,f(r.d),f(r.p,4),f(r.e,5)]))}
function download(filename,content,mime='text/csv;charset=utf-8'){let url=URL.createObjectURL(new Blob([content],{type:mime})),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function exp(){if(!state.result)return;let r=state.result;let cols=['i','T','tv','pressure','feed','feed_temp','heating','evap','crystals','mother','q','gross','sensible','recovered','pinch','mass_error','salt_error','energy_error'];let csv=['scenario;'+cols.join(';'),...r.stages.map(s=>[state.scenario,...cols.map(k=>s[k]??'')].join(';')),'','indicateur;valeur;unite',...['yield_pct;%','energy;kWh/t','crystals;kg/h','evap;kg/h','steam;kg/h','mother;kg/h','d50;mm','d10;mm','d90;mm','qrec;kW'].map(x=>{let[k,u]=x.split(';');return [k,r[k],u].join(';')}),'','parametre;valeur',...Object.entries(r.params).map(([k,v])=>k+';'+(Array.isArray(v)?v.join(' / '):v)),'','Note;D50 indicatif non calibre;'];download('CRYSTALOPT_'+state.scenario+'.csv','\ufeff'+csv.join('\n'));toast('Export CSV téléchargé')}
function boot(){
 createForm();initScientific();hero=new CrystalScene($('#hero3d'),{hero:true});plant=new CrystalScene($('#plant3d'),{onSelect:equipment,onHover:hoverEquip});
 $$('.nav').forEach(e=>e.onclick=()=>show(e.dataset.page));$$('[data-go]').forEach(e=>e.onclick=()=>show(e.dataset.go));$$('#scenarios button').forEach(e=>e.onclick=()=>setScenario(e.dataset.scenario));
 $('#menu').onclick=()=>$('#sidebar').classList.toggle('open');$('#params-form').onsubmit=e=>{e.preventDefault();runSimulation()};$('#simulate-run').onclick=runSimulation;$('#home-sim-run').onclick=runSimulation;$('#start-home-sim').onclick=()=>$('#home-simulation').scrollIntoView({behavior:'smooth',block:'start'});$('#reset-inputs').onclick=()=>{fillForm();error('',$('#form-error'))};
 $('#rotate').onclick=()=>{plant.auto=!plant.auto;$('#rotate').textContent=plant.auto?'Ⅱ Pause rotation':'⟳ Rotation auto'};$('#reset-camera').onclick=()=>{plant.reset();plant.auto=false;$('#rotate').textContent='⟳ Rotation auto'};
 $('#sens-run').onclick=runSensitivity;$('#opt-run').onclick=runOpt;
 $('#apply-grain').onclick=()=>task(async()=>{let params={...state.result.params,growth:Number($('#g-G').value),tau:Number($('#g-tau').value),target:Number($('#g-target').value)};custom(await api('/api/simulate',{params}),'Hypothèses granulométriques appliquées')});
 $('#export-top').onclick=exp;$('#validation-export').onclick=()=>download('comparaison_DWSIM_Python.csv','\ufeffscenario;indicateur;unite;DWSIM;Python;ecart_pct\n'+validationRows().map(r=>[r.scenario,r.label,r.unit,r.d,r.p,r.e].join(';')).join('\n'));
 let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(render,120)});
 task(async()=>{let b=await api('/api/bootstrap');state.scenarios=b.scenarios;state.dwsim=b.dwsim;state.flows=b.flows;state.opt=b.optimization;setScenario('S1');toast('Scénarios calculés et prêts')});
}
boot();
