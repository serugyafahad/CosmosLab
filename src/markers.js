let hits=[];
function annotations(canvas,o,cam,t){
 const w=innerWidth,h=innerHeight;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,w,h);hits=[];
 const labels=$('labels').checked&&!$('hud').hidden;
 const loc=p=>project(p,cam,w,h);
 ctx.font='12px Arial';
 const used=[];
 function mark(name,p,r=2,col='#fff',dy=-10){
  const q=loc(p);if(!q)return;
  const [x,y]=q;
  if(x<0||y<0||x>w||y>h)return;
  if(r){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
  if(!labels)return;
  hits.push([x,y,name]);
  if(used.some(([a,b])=>Math.abs(a-x)<76&&Math.abs(b-y)<19))return;
  used.push(q);
  ctx.fillStyle='#d4e8ff';ctx.shadowBlur=5;ctx.shadowColor='#000';
  ctx.fillText(name,x+8,y+dy);ctx.shadowBlur=0;
  ctx.strokeStyle='#b1d7ff85';ctx.beginPath();ctx.arc(x,y,r+5,0,TAU);ctx.stroke();
 }
 if(o.kind==='system'){
  for(const [i,[name,a,e,,color]] of planets.entries()){
   ctx.strokeStyle='#bde2ff40';ctx.lineWidth=.7;ctx.beginPath();
   const pos=m=>kepler(a/32,e,m);
   for(let j=0;j<=400;j++){
    const q=loc(pos(TAU*j/400));if(q)ctx.lineTo(...q);
   }
   ctx.stroke();
   const p=pos(i*2.39+TAU*t/(365.25*a**1.5)*(name==='Halley'?-1:1));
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
