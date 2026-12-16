document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('.explore').forEach(box=>{
const names=['Référence','Récupération','Séjour','Optimisation'],fmt=x=>x.toFixed(2).replace('.',',');
box.innerHTML='<b>SCÉNARIOS  /  V3</b><nav></nav><article aria-live="polite"></article>';
const nav=box.querySelector('nav'),out=box.querySelector('article');
names.forEach((n,i)=>{let b=document.createElement('button');b.textContent='S'+i+' · '+n;nav.append(b);
b.onclick=()=>{Array.from(nav.children).forEach(c=>c.setAttribute('aria-pressed',c===b));
let r=window.cas['S'+i];
out.innerHTML='<strong>'+fmt(r.yield_pct)+' % récupérés · '+fmt(r.energy)+' kWh/t · D50 '+fmt(r.d50)+' mm</strong><table class="docutils"><tr><th>kg/h</th><th>Cristaux</th><th>Évaporation</th><th>Liqueur</th></tr>'+r.stages.map(s=>'<tr><td>DTB '+s.i+'</td><td>'+fmt(s.crystals)+'</td><td>'+fmt(s.evap)+'</td><td>'+fmt(s.mother)+'</td></tr>').join('')+'</table>';
let path=v=>v.psd.filter(t=>t.d<=8).map(t=>(42+t.d*77)+','+(168-t.cumulative*1.4)).join(' ');
out.innerHTML+='<svg viewBox="0 0 690 215" role="img" aria-label="Masse cumulée selon le diamètre"><rect x="214.48" y="28" width="86.24" height="140" fill="#fce5ad"/>'+[0,50,100].map(y=>'<path stroke="#c7d9db" d="M42 '+(168-y*1.4)+'h616"/><text x="5" y="'+(172-y*1.4)+'">'+y+'</text>').join('')+[0,2,4,6,8].map(x=>'<text x="'+(40+x*77)+'" y="186">'+x+'</text>').join('')+'<polyline points="'+path(window.cas.S0)+'" stroke="#657d9a" stroke-width="5" stroke-dasharray="5 4" fill="none"/><polyline points="'+path(r)+'" stroke="#007568" stroke-width="3" fill="none"/><text x="42" y="16">Masse cumulée (%)</text><text x="270" y="207">Diamètre (mm)</text></svg><small>Vert · S'+i+' &nbsp; Pointillés · S0 &nbsp; Zone dorée · 2,24 à 3,36 mm ('+fmt(r.fraction_target)+' % de la masse)</small>';
}});nav.children[1].click()}));