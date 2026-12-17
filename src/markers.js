let hits=[];
function orbitAt(name,t){
 if(name==='Sun')return [0,0,0];
 const i=planets.findIndex(p=>p[0]===name),[,a,e]=planets[i];
 return kepler(a/32,e,i*2.39+TAU*t/(365.25*a**1.5)*(name==='Halley'?-1:1));
}
function annotations(canvas,o,cam,t){
 const w=innerWidth,h=innerHeight,mag=cam.lens[0];
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,w,h);hits=[];
 const labels=$('labels').checked&&!$('hud').hidden;
 const loc=p=>project(p,cam,w,h);
 ctx.font='12px Arial';
 const used=[];
 function mark(name,p,r=2,col='#fff',dy=-10){
  const q=loc(p);if(!q)return;
  if(o.kind==='system')r*=Math.min(3.2,Math.max(1,mag**.25));
  const [x,y]=q;
  if(x<0||y<0||x>w||y>h)return;
  if(r){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
  if(!labels)return;
  hits.push([x,y,name]);
  if(name!==cam.follow&&used.some(([a,b])=>Math.abs(a-x)<76&&Math.abs(b-y)<19))return;
  used.push(q);
  ctx.fillStyle='#d4e8ff';ctx.shadowBlur=5;ctx.shadowColor='#000';
  ctx.fillText(name,x+r+7,y+dy-r*.4);ctx.shadowBlur=0;
  ctx.strokeStyle='#b1d7ff85';ctx.beginPath();ctx.arc(x,y,r+5,0,TAU);ctx.stroke();
 }
 if(o.kind==='system'){
  for(const [i,[name,a,e,,color]] of planets.entries()){
   ctx.strokeStyle='#bde2ff40';ctx.lineWidth=.7;ctx.beginPath();
   // Uniform eccentric anomaly keeps even the comet's perihelion smooth.
   const steps=Math.ceil(160*Math.sqrt(Math.max(1,mag*a/32)));
   const b=a*Math.sqrt(1-e*e)/32;
   let drawing=false;
   for(let j=0;j<=steps;j++){
    const E=TAU*j/steps,q=loc([a*(Math.cos(E)-e)/32,0,b*Math.sin(E)]);
    if(!q){drawing=false;continue}
    if(drawing)ctx.lineTo(...q);else ctx.moveTo(...q);
    drawing=true;
   }
   ctx.stroke();
   const p=orbitAt(name,t);
   mark(name,p,i>=4&&i<8?4:2,'rgb('+color.map(v=>Math.round(v*255))+')');
  }
  mark('Sun',[0,0,0],6,'#ffda81');
 }else if(o.kind==='group'){
  mark('Milky Way',[-.5,0,0],0);mark('Andromeda',[.5,0,0],0);
 }else if(o.kind==='disk'){
  if(o.name==='Milky Way'){
   mark('Sagittarius A*',[0,0,0],0);
   const a=rotation(8.2)/8.2*.0010227*t;
   mark('Solar System',[.535*Math.cos(a),0,.535*Math.sin(a)],1);
  }
 }else if(o.kind==='field')mark('Sun',[0,0,0],4,'#ffe8c4');
}
