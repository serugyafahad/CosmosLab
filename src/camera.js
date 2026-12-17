const plus=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function camera(){return {yaw:.32,pitch:.48,d:2.65,target:[0,0,0],free:false,lens:[1,0,0]}}
function axes(cam){
  const {yaw:y,pitch:p}=cam,s=Math.sin(y),t=Math.sin(p),u=Math.cos(y),v=Math.cos(p);
  return [[u,0,-s],[-s*t,v,-u*t],[-s*v,-t,-u*v]];
}
function turn(cam,x,y){
  const eye=plus(cam.target,axes(cam)[2],-cam.d);
  const sensitivity=.005/Math.max(1,cam.lens[0]);
  cam.yaw-=x*sensitivity;
  cam.pitch=Math.max(-1.56,Math.min(1.56,cam.pitch+y*sensitivity));
  if(cam.free)cam.target=plus(eye,axes(cam)[2],cam.d);
}
function project(p,cam,w,h){
  const a=axes(cam),r=plus(p,cam.target,-1),z=dot(r,a[2])+cam.d;
  if(z<=.001)return null;
  const [mag,cx,cy]=cam.lens;
  const f=Math.min(w,h)*1.08*mag;
  return [w/2+f*(dot(r,a[0])/z-cx),h/2-f*(dot(r,a[1])/z-cy)];
}
function distanceText(ly){
  for(const [n,u] of [[1e9,'Gly'],[1e6,'Mly'],[1000,'kly'],[.01,'ly'],[auLY*.01,'AU'],[0,'km']])
    if(ly>=n)return Number((ly/(u==='ly'?1:u==='AU'?auLY:u==='km'?1/9.46073e12:n)).toPrecision(4))+' '+u;
}
// Local origins are rebound at destination changes. Retain double precision on the CPU.
const parentScene={
 'Cosmic web':'Observable universe','Virgo Cluster':'Cosmic web','Local Group':'Cosmic web',
 'Milky Way':'Local Group','Andromeda':'Local Group','Solar neighbourhood':'Milky Way',
 'Solar System':'Solar neighbourhood','Orion Nebula':'Milky Way','Pleiades':'Milky Way',
 'Crab Pulsar':'Milky Way','Proxima Centauri':'Solar neighbourhood','Sun':'Solar System',
 'Moon':'Earth','Europa':'Jupiter',...Object.fromEntries(planets.map(([n])=>[n,'Solar System']))
};
function nextScale(o){
 return {'Observable universe':'Cosmic web','Cosmic web':'Virgo Cluster','Virgo Cluster':'Local Group',
 'Local Group':'Milky Way','Milky Way':'Solar neighbourhood','Solar neighbourhood':'Solar System',
 'Solar System':'Earth','Earth':'Moon','Jupiter':'Europa'}[o.name];
}

// Normalized film coordinates use the short viewport dimension on both axes.
// screen = magnification * (camera slope - centre).
function filmPoint(x,y,w,h){
 const f=1.08*Math.min(w,h);
 return [(x-w/2)/f,(h/2-y)/f];
}
function lensStep(lens,factor,from,to,limit){
 const z=Math.max(.25,Math.min(limit,lens[0]*factor));
 return [z,...from.map((v,i)=>lens[i+1]+v/lens[0]-to[i]/z)];
}
function easeLens(a,b,dt){
 // Interpolate the affine projection as a whole. Every common fixed point
 // of the two projections remains stationary throughout the animation.
 const k=-Math.expm1(-16*dt);
 const z=a[0]+(b[0]-a[0])*k;
 const next=[z,...[1,2].map(i=>((1-k)*a[i]*a[0]+k*b[i]*b[0])/z)];
 return Math.max(...next.map((v,i)=>Math.abs(v-b[i])*(i?z:1)))<1e-7?b.slice():next;
}
function wheelScale(delta,mode,height,trackpad){
 const pixels=delta*(mode===1?16:mode===2?height:1);
 return Math.exp(Math.max(-.45,Math.min(.45,-pixels*(trackpad?.012:.0018))));
}
