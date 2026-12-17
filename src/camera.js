const plus=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function camera(){return {yaw:.32,pitch:.48,d:2.65,target:[0,0,0],free:false}}
function axes(cam){
  const {yaw:y,pitch:p}=cam,s=Math.sin(y),t=Math.sin(p),u=Math.cos(y),v=Math.cos(p);
  return [[u,0,-s],[-s*t,v,-u*t],[-s*v,-t,-u*v]];
}
function turn(cam,x,y){
  const eye=plus(cam.target,axes(cam)[2],-cam.d);
  cam.yaw-=x*.005;
  cam.pitch=Math.max(-1.56,Math.min(1.56,cam.pitch+y*.005));
  if(cam.free)cam.target=plus(eye,axes(cam)[2],cam.d);
}
function project(p,cam,w,h){
  const a=axes(cam),r=plus(p,cam.target,-1),z=dot(r,a[2])+cam.d;
  if(z<=.001)return null;
  const f=Math.min(w,h)*1.08/z;
  return [w/2+f*dot(r,a[0]),h/2-f*dot(r,a[1])];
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
