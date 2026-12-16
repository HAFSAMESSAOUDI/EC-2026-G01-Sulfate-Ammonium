/* Offline 3D geometry renderer: perspective projection of actual 3D meshes,
   orbit camera, animated material flows, mesh depth sorting and hover picking.
   Not CFD or equipment sizing. */
class CrystalScene{
 constructor(canvas,{hero=false,onSelect=null,onHover=null}={}){
  this.cv=canvas;this.ctx=canvas.getContext('2d');this.hero=hero;this.onSelect=onSelect;this.onHover=onHover;
  this.az=hero?-.56:-.40;this.el=hero?.22:.42;this.zoom=1;this.auto=hero;this.mesh=[];this.flows=[];this.labels=[];this.selected='DTB-1';this.recover=true;this.hits=[];this.paths=[];this.cursor=null;this.drag=null;this.last=0;
  this.rebuild();this.install();requestAnimationFrame(t=>this.tick(t));
 }
 reset(){this.az=this.hero?-.56:-.40;this.el=this.hero?.22:.42;this.zoom=1;}
 setRecover(recover){if(this.recover!==recover){this.recover=recover;this.rebuild()}}
 setSelected(x){this.selected=x}
 color(hex,f){let h=hex.replace('#','');let a=[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];return 'rgb('+a.map(v=>Math.round(Math.min(255,Math.max(0,v*f)))).join(',')+')'}
 face(v,col,id=null,outline=false){this.mesh.push({v,col,id,outline})}
 cube(x,y,z,w,h,d,col,id){let v=[[x-w/2,y-h/2,z-d/2],[x+w/2,y-h/2,z-d/2],[x+w/2,y+h/2,z-d/2],[x-w/2,y+h/2,z-d/2],[x-w/2,y-h/2,z+d/2],[x+w/2,y-h/2,z+d/2],[x+w/2,y+h/2,z+d/2],[x-w/2,y+h/2,z+d/2]];[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]].forEach(f=>this.face(f.map(i=>v[i]),col,id,true))}
 tube(x,y,z,r,h,col,id,n=28,r2=r){
  let bot=[],top=[];for(let i=0;i<n;i++){let a=i*Math.PI*2/n;bot.push([x+r*Math.cos(a),y,z+r*Math.sin(a)]);top.push([x+r2*Math.cos(a),y+h,z+r2*Math.sin(a)])}
  for(let i=0;i<n;i++){let j=(i+1)%n;this.face([bot[i],top[i],top[j],bot[j]],col,id)}
  this.face([...top].reverse(),col,id);this.face(bot,col,id)
 }
 pipeSegment(p,q,r,col,id){
  let v=q.map((x,i)=>x-p[i]),len=Math.hypot(...v);if(len<.001)return;v=v.map(x=>x/len);
  let a=Math.abs(v[1])>.88?[1,0,0]:[0,1,0];let u=this.cross(v,a),ul=Math.hypot(...u);u=u.map(x=>x/ul);let w=this.cross(v,u);let n=8;
  let P=[],Q=[];for(let i=0;i<n;i++){let ang=i*2*Math.PI/n;let off=u.map((x,j)=>r*(x*Math.cos(ang)+w[j]*Math.sin(ang)));P.push(p.map((x,j)=>x+off[j]));Q.push(q.map((x,j)=>x+off[j]))}
  for(let i=0;i<n;i++){let j=(i+1)%n;this.face([P[i],Q[i],Q[j],P[j]],col,id)}
 }
 cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
 pipe(points,col,id,r=.065){for(let j=1;j<points.length;j++)this.pipeSegment(points[j-1],points[j],r,col,id);this.flows.push({points,col,id})}
 vessel(x,z,id,scale=1){
  let S=(v)=>v*scale, at=(y)=>S(y),r=S(.83),h=S(2.4), body='#e4d9e9';
  // Strong legs, base, conical bottom and flanged vessel.
  for(let dx of [-.52,.52])for(let dz of [-.48,.48])this.cube(x+S(dx),S(.42),z+S(dz),S(.12),S(.80),S(.13),'#b9a5c5',id)
  this.tube(x,at(.42),z,S(.16),S(.70),'#d1b9d8',id,28,r);
  this.tube(x,at(1.12),z,r,h,body,id);
  this.tube(x,at(1.14),z,r+S(.035),S(.16),'#c2a7d3',id);
  this.tube(x,at(2.73),z,r+S(.025),S(.14),'#c7afdf',id);
  this.tube(x,at(3.45),z,r+S(.055),S(.14),'#bfa8d3',id);
  this.tube(x,at(3.59),z,r,S(.40),'#ddd1e7',id,28,S(.34));
  this.tube(x,at(3.95),z,S(.30),S(.25),'#c0a8d5',id);
  this.cube(x,at(4.23),z,S(.45),S(.22),S(.48),'#aa91c7',id);
  // Front sight glass: richly shaded translucent-like violet metal strip with liquid.
  this.cube(x,at(2.1),z+r+.017,S(.25),S(1.27),S(.035),'#a18ec9',id);
  this.cube(x,at(1.91),z+r+.043,S(.15),S(.83),S(.026),'#c2a4e6',id);
  this.cube(x,at(2.5),z+r+.038,S(.15),S(.25),S(.02),'#f6e9fb',id);
  this.gauges.push({x,z:z+r+.064,scale});
  // Nozzles and gauge
  this.pipeSegment([x+r,at(2.65),z],[x+r+S(.3),at(2.65),z],S(.12),'#bda9c8',id);
  this.pipeSegment([x-r,at(2.1),z],[x-r-S(.25),at(2.1),z],S(.10),'#bda9c8',id);
  this.labels.push({id,pos:[x,at(4.6),z],text:id})
 }
 hx(x,z,id){
  // Horizontal shell-and-tube exchanger on two supports.
  this.cube(x-.56,.25,z,.16,.5,.56,'#b6a4c5',id);this.cube(x+.56,.25,z,.16,.5,.56,'#b6a4c5',id);
  this.pipeSegment([x-.76,.80,z],[x+.76,.80,z],.37,'#eec9bf',id);
  this.pipeSegment([x-.77,.80,z],[x-.60,.80,z],.42,'#dba6ba',id);
  this.pipeSegment([x+.60,.80,z],[x+.77,.80,z],.42,'#dba6ba',id);
  this.labels.push({id,pos:[x,1.36,z],text:id})
 }
 rebuild(){
  this.mesh=[];this.labels=[];this.flows=[];this.gauges=[];
  if(this.hero){this.vessel(0,0,'DTB',1.15);this.pipe([[-1.1,1.5,0],[-1.65,1.5,0],[-1.65,3.2,0],[-1.05,3.2,0]],'#e6a6c6','Loop',.095);this.hx(1.72,.3,'E');this.pipe([[.99,2.98,0],[2.48,2.98,0],[2.48,.8,.3]],'#f4b28f','Vapeur',.095);this.labels=[];return}
  const xs=[-4.7,0,4.7],pink='#dc87b2',purple='#a990d8',orange='#efb081',green='#7ac8c3',crystal='#e8c9a7';
  xs.forEach((x,j)=>{
   const i=j+1,id='DTB-'+i;this.vessel(x,0,id);
   if(this.recover)this.hx(x,2.0,'E-10'+i);
   // feed manifold into heat exchanger/DTB; distinct vapor and liquor routes.
   this.pipe([[x,0.22,4.0],[x,0.22,2.0],[x-.94,0.22,2.0],...(this.recover?[[x-.94,.80,2.0],[x-.76,.80,2.0]]:[[x-1.32,.22,2.0]])],pink,'F'+i,.065)
   this.pipe(this.recover?[[x+.76,.8,2.0],[x+1.36,.8,2.0],[x+1.36,2.1,2.0],[x+1.36,2.1,0],[x+.84,2.1,0]]:[[x-1.32,.22,2.0],[x-1.32,2.1,2.0],[x-1.32,2.1,0],[x-.84,2.1,0]],pink,'F'+i);
   // crystal drop to product bins
   this.pipe([[x,.47,0],[x,.23,0],[x,.23,-1.3],[x,.23,-1.75]],crystal,'C'+i,.09)
   this.cube(x,.14,-2.12,1.15,.28,.90,'#ecdbd7','C'+i)
   this.labels.push({id:'C'+i,pos:[x,.52,-2.25],text:'CRISTAUX '+i,small:true});
   // condensate from recovery or heating jacket to manifold
   this.pipe(this.recover?[[x+.45,.8,2.25],[x+.45,.2,2.25],[x+.45,.2,3.2],[x+1.25,.2,3.2]]:[[x+.82,2.9,-.05],[x+1.3,2.9,-.05],[x+1.3,.22,-.05],[x+1.3,.22,3.2]],green,'K'+i,.048);
   if(j<2){let nx=xs[j+1];
    this.pipe([[x,4.04,0],[x,4.72,0],[nx-1.25,4.72,0],[nx-1.25,3.02,0],[nx-.84,3.02,0]],orange,'V'+i,.085);
    this.pipe([[x+.83,1.45,0],[x+1.55,1.45,0],[x+1.55,1.45,-.85],[nx-1.4,1.45,-.85],[nx-1.4,1.95,0],[nx-.83,1.95,0]],purple,'M'+i,.075);
   }else{
    this.pipe([[x,4.04,0],[x,4.72,0],[x+2.0,4.72,0]],orange,'V'+i,.085);
    this.pipe([[x+.83,1.45,0],[x+2.0,1.45,0]],purple,'M'+i,.075);
   }
  });
  this.pipe([[-7,0.22,4],[-4.7,.22,4],[0,.22,4],[4.7,.22,4]],pink,'FEED',.105);
  this.pipe([[-7,3.02,0],[-5.54,3.02,0]],orange,'STEAM',.09);
  this.labels.push({id:'FEED',pos:[-6.4,.55,4.0],text:'ALIMENTATION',small:true},{id:'STEAM',pos:[-6.55,3.35,0],text:'VAPEUR FRAÎCHE',small:true},{id:'M3',pos:[6.4,1.75,0],text:'PURGE',small:true},{id:'V3',pos:[6.30,5.0,0],text:'VAPEUR FINALE',small:true})
 }
 project(p){
  let x=p[0],y=p[1]-(this.hero?2.5:2.1),z=p[2]-(this.hero?0:0.7),ca=Math.cos(this.az),sa=Math.sin(this.az);
  let rx=ca*x-sa*z,rz=sa*x+ca*z,ce=Math.cos(this.el),se=Math.sin(this.el),ry=ce*y-se*rz,depth=se*y+ce*rz;
  let factor=this.dist/(this.dist-depth),scale=this.scale*factor;
  return {x:this.w/2+rx*scale,y:this.h*(this.hero?.52:.53)-ry*scale,z:depth}
 }
 install(){
  if(this.hero)return;
  let el=this.cv;
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);this.drag={x:e.clientX,y:e.clientY,az:this.az,el:this.el,moved:false};this.auto=false})
  el.addEventListener('pointermove',e=>{let r=el.getBoundingClientRect();this.cursor={x:e.clientX-r.left,y:e.clientY-r.top};if(this.drag){let dx=e.clientX-this.drag.x,dy=e.clientY-this.drag.y;if(Math.hypot(dx,dy)>4)this.drag.moved=true;this.az=this.drag.az-dx*.007;this.el=Math.max(-.05,Math.min(1.12,this.drag.el+dy*.007));this.onHover?.(null)}else{let hit=this.pick(this.cursor);this.onHover?.(hit,this.cursor)}})
  el.addEventListener('pointerup',e=>{if(this.drag&&!this.drag.moved){let r=el.getBoundingClientRect(),hit=this.pick({x:e.clientX-r.left,y:e.clientY-r.top});if(hit){this.selected=hit;this.onSelect?.(hit)}}this.drag=null})
  el.addEventListener('pointerleave',()=>{this.cursor=null;this.onHover?.(null)})
  el.addEventListener('wheel',e=>{e.preventDefault();this.zoom=Math.max(.65,Math.min(2.5,this.zoom*Math.exp(-e.deltaY*.001)));this.onHover?.(null)},{passive:false})
 }
 pick(p){
  for(let hit of [...this.hits].reverse()){if(p.x>=hit.x&&p.x<=hit.x+hit.w&&p.y>=hit.y&&p.y<=hit.y+hit.h)return hit.id}
  let best={d:13,id:null};for(let path of this.paths){for(let j=1;j<path.pts.length;j++){let a=path.pts[j-1],b=path.pts[j],dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1))),dist=Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);if(dist<best.d)best={d:dist,id:path.id}}}
  if(best.id)return best.id;
  for(let f of this.faceHits||[]){let inside=false;for(let i=0,j=f.points.length-1;i<f.points.length;j=i++){let a=f.points[i],b=f.points[j];if((a.y>p.y)!=(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside}if(inside&&f.id)return f.id}
  return null
 }
 tick(time){requestAnimationFrame(t=>this.tick(t));if(time-this.last<32||!this.cv.offsetWidth||document.hidden)return;this.last=time;if(this.auto)this.az+=this.hero?.008:.003;this.render(time)}
 render(time){
  let cv=this.cv,c=this.ctx,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  let dpr=Math.min(devicePixelRatio||1,2);if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  this.w=w;this.h=h;this.dist=this.hero?13:24;this.scale=Math.min(w/(this.hero?6.8:16),h/(this.hero?5.8:8.8))*this.zoom;
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
  // Ground grid and soft projected shadow.
  c.lineWidth=.65;c.strokeStyle=this.hero?'#dbc9e651':'#d8cde76c';
  if(!this.hero){for(let j=-8;j<=8;j++){let a=this.project([j,0,-3.1]),b=this.project([j,0,4.5]);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}for(let j=-3;j<=4;j++){let a=this.project([-7.3,0,j]),b=this.project([7.3,0,j]);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}
  let centers=this.hero?[0]:[-4.7,0,4.7];centers.forEach(x=>{let p=this.project([x,0,0]),r=this.scale*1.7;let grad=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);grad.addColorStop(0,'#aa89b42d');grad.addColorStop(1,'#aa89b400');c.fillStyle=grad;c.save();c.translate(p.x,p.y);c.scale(1,.40);c.translate(-p.x,-p.y);c.beginPath();c.arc(p.x,p.y,r,0,Math.PI*2);c.fill();c.restore()});
  let polys=this.mesh.map(f=>{let a=f.v[0],b=f.v[1],d=f.v[2];let n=this.cross(b.map((v,i)=>v-a[i]),d.map((v,i)=>v-a[i])),nl=Math.hypot(...n)||1;let shade=.76+.24*Math.abs((n[0]*-.35+n[1]*.8+n[2]*.50)/nl);let pts=f.v.map(v=>this.project(v));return{f,pts,dep:pts.reduce((s,p)=>s+p.z,0)/pts.length,shade}});
  polys.sort((a,b)=>a.dep-b.dep);
  this.faceHits=[];
  for(let {f,pts,shade} of polys){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle=this.color(f.col,shade);c.fill();c.strokeStyle=this.color(f.col,shade*.995);c.lineWidth=.45;c.stroke();if(f.id&&!this.hero)this.faceHits.unshift({points:pts,id:f.id})}
  // Moving crystal grains in the sight glass (illustrative, not hydrodynamics).
  if(Math.cos(this.az)>.28){for(let g of this.gauges){for(let j=0;j<7;j++){let y=(1.55+((time*.00038+j*.109)% .70))*g.scale;let x=g.x+Math.sin(time*.0014+j*2.4)*.045*g.scale;let p=this.project([x,y,g.z]);c.fillStyle=j%2?'#fff8ed':'#f4e1fc';let a=Math.max(1.2,this.scale*.024);c.beginPath();c.moveTo(p.x,p.y-a);c.lineTo(p.x+a,p.y);c.lineTo(p.x,p.y+a);c.lineTo(p.x-a,p.y);c.closePath();c.fill()}}}
  this.paths=[];
  for(let [i,flow] of this.flows.entries()){
   let pts=flow.points.map(p=>this.project(p));this.paths.push({pts,id:flow.id});
   // Particle pulses in the actual 3D line; these are schematic directions.
   let lengths=flow.points.slice(1).map((p,j)=>Math.hypot(...p.map((v,k)=>v-flow.points[j][k]))),total=lengths.reduce((a,b)=>a+b,0);
   for(let k=0;k<Math.max(1,Math.ceil(total/1.2));k++){let loc=((time*.0012+k*1.2+i*.27)%total),j=0;while(j<lengths.length-1&&loc>lengths[j])loc-=lengths[j++];let f=loc/(lengths[j]||1),p=this.project(flow.points[j].map((x,n)=>x+(flow.points[j+1][n]-x)*f));c.fillStyle='#fff9';c.beginPath();c.arc(p.x,p.y,Math.max(1.7,this.scale*.044),0,Math.PI*2);c.fill()}
  }
  if(!this.hero){this.hits=[];for(let lab of this.labels){let p=this.project(lab.pos);c.font=(lab.small?'bold 9px':'bold 11px')+' Segoe UI, sans-serif';let ww=c.measureText(lab.text).width+18,hh=lab.small?19:25;let x=p.x-ww/2,y=p.y-hh;let sel=lab.id===this.selected;c.fillStyle=sel?'#b18fdc':'#fffffff0';c.strokeStyle=sel?'#b18fdc':'#e8dcec';c.lineWidth=1;c.beginPath();c.roundRect(x,y,ww,hh,7);c.fill();c.stroke();c.fillStyle=sel?'#fff':'#806499';c.textAlign='center';c.textBaseline='middle';c.fillText(lab.text,p.x,y+hh/2);this.hits.push({x,y,w:ww,h:hh,id:lab.id})}}
 }
}
