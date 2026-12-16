/* Offline responsive canvas charts, no CDN. */
const PALETTE=['#b28bd9','#e6a0c6','#f4b494','#76bfb3','#9685c6'];
function chart(canvas,config){
 if(!canvas||!canvas.offsetWidth)return;
 let w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=w*dpr;canvas.height=h*dpr;let c=canvas.getContext('2d');c.scale(dpr,dpr);
 c.font='11px Segoe UI, sans-serif';c.fillStyle='#82748e';c.strokeStyle='#eee8f4';
 const l=57,r=16,t=config.yLabel?27:20,b=config.xLabel?67:47, plotW=w-l-r,plotH=h-t-b;
 let series=config.series||[], all=series.flatMap(s=>s.data.filter(p=>p.y!==null&&Number.isFinite(p.y)));
 if(!all.length){c.textAlign='center';c.fillText('Aucune donnée disponible',w/2,h/2);return}
 let isBar=config.type==='bar', scatter=config.type==='scatter', categories=config.categories||[];
 let xs=all.map(p=>p.x),ys=all.map(p=>p.y);
 let maxY=config.yMax??Math.max(...ys)*1.17,minY=config.yMin??Math.min(0,...ys);
 if(maxY===minY)maxY+=1;
 let minX=config.xMin??Math.min(...xs),maxX=config.xMax??Math.max(...xs);if(minX===maxX)maxX+=1;
 const X=x=>isBar?l+plotW*(x+.5)/categories.length:l+plotW*(x-minX)/(maxX-minX),Y=y=>t+plotH*(maxY-y)/(maxY-minY);
 function nice(v){return Math.abs(v)>=1000?v.toLocaleString('fr-FR',{maximumFractionDigits:0}):v.toLocaleString('fr-FR',{maximumFractionDigits:Math.abs(maxY-minY)<10?2:1})}
 c.textAlign='right';c.textBaseline='middle';
 for(let j=0;j<=4;j++){let val=minY+(maxY-minY)*j/4,py=Y(val);c.strokeStyle='#eee9f3';c.beginPath();c.moveTo(l,py);c.lineTo(w-r,py);c.stroke();c.fillStyle='#94899f';c.fillText(nice(val),l-9,py)}
 c.textAlign='center';c.textBaseline='top';c.fillStyle='#8b819d';
 if(isBar){categories.forEach((x,i)=>c.fillText(x,X(i),h-b+8))}
 else {for(let j=0;j<=4;j++){let x=minX+(maxX-minX)*j/4;c.fillText(nice(x),X(x),h-b+8)}}
 const hits=[];
 if(isBar){let groupWidth=Math.min(78,plotW/categories.length*.68),bw=groupWidth/series.length-3;
 series.forEach((s,k)=>s.data.forEach(p=>{if(p.y==null)return;let x=X(p.x)-groupWidth/2+k*(bw+3),yy=Y(p.y),base=Y(Math.max(minY,0));let grad=c.createLinearGradient(0,yy,0,base);grad.addColorStop(0,s.color||PALETTE[k]);grad.addColorStop(1,(s.color||PALETTE[k])+'90');c.fillStyle=grad;c.beginPath();c.roundRect(x,Math.min(yy,base),bw,Math.max(2,Math.abs(base-yy)),[6,6,2,2]);c.fill();hits.push({x:x+bw/2,y:yy,label:s.label||categories[p.x],value:p.y});if(series.length===1){c.textAlign='center';c.textBaseline='bottom';c.fillStyle='#77648b';c.font='bold 11px Segoe UI';c.fillText(nice(p.y),x+bw/2,yy-4);c.font='11px Segoe UI'}}))
 }else{series.forEach((s,k)=>{c.strokeStyle=s.color||PALETTE[k];c.fillStyle=s.color||PALETTE[k];c.lineWidth=s.lineWidth||2.5;let last=false;if(!scatter||s.connect){c.beginPath();s.data.forEach(p=>{if(p.y==null||!Number.isFinite(p.y)){last=false;return}if(last)c.lineTo(X(p.x),Y(p.y));else c.moveTo(X(p.x),Y(p.y));last=true;});c.stroke()}if(scatter||s.dots){s.data.forEach(p=>{if(p.y==null)return;c.globalAlpha=s.alpha??.9;c.beginPath();c.arc(X(p.x),Y(p.y),s.radius||3.3,0,Math.PI*2);c.fill();c.globalAlpha=1;hits.push({x:X(p.x),y:Y(p.y),value:p.y,label:s.label||'',extra:p.x})})}else{s.data.forEach(p=>p.y!=null&&hits.push({x:X(p.x),y:Y(p.y),value:p.y,label:s.label||'',extra:p.x}))}})}
 let xp=l,yp=h-14;c.font='10px Segoe UI';c.textBaseline='middle';c.textAlign='left';for(let [k,s] of series.entries()){if(!s.label)continue;let tw=c.measureText(s.label).width;if(xp+tw>w-8)break;c.fillStyle=s.color||PALETTE[k];c.beginPath();c.roundRect(xp,yp-4,12,8,3);c.fill();c.fillStyle='#82748e';c.fillText(s.label,xp+17,yp);xp+=tw+30}
 if(config.xLabel){c.fillStyle='#766987';c.textAlign='center';c.fillText(config.xLabel,l+plotW/2,h-34)}
 if(config.yLabel){c.fillStyle='#766987';c.textAlign='left';c.fillText(config.yLabel,l,t-15)}
 // Chart hover via native title: values remain available without a framework.
 canvas.onmousemove=e=>{let rect=canvas.getBoundingClientRect(),px=e.clientX-rect.left,py=e.clientY-rect.top;let match=hits.reduce((a,p)=>{let dist=Math.hypot(p.x-px,p.y-py);return dist<a.dist?{dist,p}:a},{dist:24,p:null}).p;canvas.title=match?match.label+': '+nice(match.value)+(match.extra!==undefined?' · x = '+nice(match.extra):''):''};
}
