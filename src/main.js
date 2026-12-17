const $=id=>document.getElementById(id);
const sky=$('sky'),overlay=$('overlay');
let gpu,object=objects[0],cam=camera(),level=1,t=0,playing=true,direction=1;
let transition=0,touring=false,stop=0,next=0,zoom=cam.d,mode='Orbit';
const itinerary=['Observable universe','Cosmic web','Virgo Cluster','Local Group','Andromeda','Milky Way','Orion Nebula','Solar neighbourhood','Solar System','Earth','Sun','Crab Pulsar','Galaxy encounter'];
function pane(id){
 document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==id);
 document.querySelectorAll('[data-pane]').forEach(b=>b.classList.toggle('active',b.dataset.pane===id));
 if(id==='atlas')$('query').focus();
}
function stopTour(){
 touring=false;$('tour').textContent='▷ Tour';$('caption').textContent='';
}
function reset(){
 cam=camera();mode='Orbit';
 if(object.kind==='body'||object.kind==='star'||object.kind==='pulse')cam.d=3.4;
 if(object.kind==='pair')cam.d=5.2;
 if(object.kind==='system')cam.pitch=1.05;
 if(object.kind==='disk')cam.d=2.04;
 if(object.name==='Andromeda')cam.pitch=.26;
 zoom=cam.d;
}
function travel(o,auto=false,saved=null){
 if(!auto)stopTour();
 pane();clearTimeout(transition);sky.style.opacity=1;overlay.style.opacity=1;
 if(o.kind==='kerr'){portal();return}
 sky.style.opacity=.04;overlay.style.opacity=0;
 transition=setTimeout(()=>{
  object=o;t=0;reset();
  if(saved){cam=saved.cam;zoom=cam.d;t=saved.t;mode=saved.mode}
  $('name').textContent=$('title').textContent=o.name;$('type').textContent=o.type;
  $('note').textContent=o.note+' Visual structure is procedural.';
  $('surface').disabled=o.kind!=='body';
  $('wider').disabled=!parentScene[o.name];
  $('closer').disabled=!nextScale(o);
  $('closer').textContent=nextScale(o)?'↓ '+nextScale(o):'↓ Explore';
  $('caption').textContent=auto?o.note:'';
  populate(o,level,gpu);sky.style.opacity=1;overlay.style.opacity=1;
 },260);
}
function search(){
 const q=$('query').value.toLowerCase();
 $('entries').replaceChildren();
 for(const o of objects.filter(o=>(o.name+' '+o.type).toLowerCase().includes(q))){
  const b=document.createElement('button');b.innerHTML=o.name+'<small>'+o.type+'</small>';
  b.onclick=()=>travel(o);$('entries').append(b);
 }
}
function cinematic(v){$('hud').hidden=v;$('show').hidden=!v}
const keys=new Set(),fingers=new Map();
let tap=null;
function pinch(){
 const [a,b]=[...fingers.values()];
 return Math.hypot(a[0]-b[0],a[1]-b[1]);
}
function dolly(f){
 const solid=['star','body','pulse'].includes(object.kind);
 zoom=Math.max(solid&&!cam.free?1.005:.004,Math.min(60,zoom*f));
}
function init(){
 gpu=renderer(sky);lab();search();travel(object);
 document.querySelectorAll('[data-pane]').forEach(b=>b.onclick=()=>pane($(b.dataset.pane).hidden?b.dataset.pane:null));
 $('query').oninput=search;
 $('query').onkeydown=e=>{if(e.key==='Enter')$('entries').firstChild?.click()};
 $('hole').onclick=()=>travel(findObject('Sagittarius A*'));$('back').onclick=leave;
 $('home').onclick=()=>{stopTour();reset();t=0};
 $('orbit').onclick=reset;
 $('wider').onclick=()=>travel(findObject(parentScene[object.name]));
 $('closer').onclick=()=>travel(findObject(nextScale(object)));
 $('free').onclick=()=>{cam.free=true;mode='Flight'};
 $('surface').onclick=()=>{reset();cam.d=zoom=1.003;turnSurface();pane()};
 function turnSurface(){cam.free=true;turn(cam,296,0);mode='Surface'}
 $('pause').onclick=()=>{playing=!playing;$('pause').textContent=playing?'Ⅱ':'▶'};
 $('reverse').onclick=()=>direction*=-1;
 $('tour').onclick=()=>{if(touring)return stopTour();touring=true;stop=0;next=0;$('tour').textContent='■ Stop'};
 $('quality').onchange=()=>{level=Math.max(0,$('quality').selectedIndex-1);populate(object,level,gpu)};
 $('theme').onchange=()=>document.documentElement.style.setProperty('--a',['#83dcff','#ffbe78','#ff726e'][$('theme').selectedIndex]);
 $('save').onclick=()=>{
  try{localStorage['CosmosLab.'+$('slot').selectedIndex]=JSON.stringify({name:object.name,cam,t,mode});$('message').textContent='View saved locally.'}
  catch{$('message').textContent='Storage unavailable.'}
 };
 $('restore').onclick=()=>{
  try{const s=JSON.parse(localStorage['CosmosLab.'+$('slot').selectedIndex]);travel(findObject(s.name),false,s)}
  catch{$('message').textContent='No saved view available.'}
 };
 $('full').onclick=async()=>{try{await(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}catch{$('full').textContent='Unavailable'}};
 $('show').onclick=()=>cinematic(false);$('hide').onclick=()=>cinematic(true);
 $('shot').onclick=()=>{
  render();const c=document.createElement('canvas');c.width=sky.width;c.height=sky.height;
  const ctx=c.getContext('2d');ctx.drawImage(sky,0,0);ctx.drawImage(overlay,0,0,c.width,c.height);
  const a=document.createElement('a');a.download='CosmosLab-'+object.name+'.png';a.href=c.toDataURL();a.click();
 };
 sky.onwheel=e=>{e.preventDefault();stopTour();dolly(Math.exp(.001*e.deltaY))};
 sky.onpointerdown=e=>{
  pane();stopTour();sky.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,[e.clientX,e.clientY]);tap=fingers.size===1?[e.clientX,e.clientY]:null;
 };
 sky.onpointermove=e=>{
  const p=fingers.get(e.pointerId);if(!p)return;
  const old=fingers.size===2?pinch():0;
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(old)dolly(old/Math.max(1,pinch()));else turn(cam,e.clientX-p[0],e.clientY-p[1]);
 };
 sky.onpointercancel=e=>{fingers.delete(e.pointerId);tap=null};
 sky.onpointerup=e=>{
  fingers.delete(e.pointerId);
  if(tap&&Math.hypot(tap[0]-e.clientX,tap[1]-e.clientY)<5){
   const dist=([x,y])=>Math.hypot(x-e.clientX,y-e.clientY);
   const h=hits.sort((a,b)=>dist(a)-dist(b))[0];if(h&&dist(h)<21)travel(findObject(h[2]));
  }
  tap=null;
 };
 addEventListener('keydown',e=>{
  if(!$('portal').hidden)return;
  if(e.key==='Escape'){pane();cinematic(false);stopTour();document.activeElement.blur();return}
  if(e.target.matches('input,select')||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();keys.add(k);
  if(k==='/'){e.preventDefault();pane('atlas')}
  if(k===' '){e.preventDefault();if(!e.repeat)$('pause').click()}
  if(k==='h')cinematic(!$('hud').hidden);
 });
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
 sky.addEventListener('webglcontextlost',()=>fail('Graphics context lost. Reload to restart.'));
 requestAnimationFrame(frame);
}
function render(){
 gpu.draw(object,cam,t,levels[level][1],encounterSpeed,$('eclipse').checked);
 annotations(overlay,object,cam,t);
}
let last=0,since=0,frames=0,slow=0;
function frame(now){
 const dt=Math.min(.15,(now-last)/1000);last=now;
 if(!$('portal').hidden||document.hidden){since=now;frames=0;requestAnimationFrame(frame);return}
 if(touring&&now>=next){
  if(stop===itinerary.length)stopTour();
  else{travel(findObject(itinerary[stop++]),true);next=now+7500}
 }
 const k=object.kind,unit=k==='web'?'Gyr':['disk','pair','group'].includes(k)?'Myr':k==='pulse'?'s':'d';
 const rate=parseFloat($('rate').value)*direction*(unit==='Gyr'?.05:unit==='Myr'?2:unit==='d'?1:1);
 if(playing)t+=dt*rate;
 if(k==='web')t=Math.max(-13.79,Math.min(100,t));
 if(touring)cam.yaw+=dt*.055;
 cam.d+=(zoom-cam.d)*(1-Math.exp(-dt*9));
 const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
 const dx=axis('d','a'),dz=axis('w','s'),x=axis('arrowright','arrowleft'),y=axis('arrowup','arrowdown');
 if(dx||dz||x||y){
  stopTour();
  if(dx||dz){cam.free=true;mode='Flight'}
  turn(cam,x*dt*220,y*dt*220);
  const [right,,forward]=axes(cam),v=dt*10**Number($('speed').value);
  cam.target=plus(plus(cam.target,right,v*dx),forward,v*dz);
 }
 const dist=distanceText(Math.hypot(...plus(cam.target,axes(cam)[2],-cam.d))*object.scale);
 $('range').textContent=mode+'  ·  '+dist+' from centre';
 $('time').textContent=(direction<0?'◀ ':'▶ ')+Number(t.toPrecision(4))+' '+unit;
 $('measure').textContent='Scene unit '+distanceText(object.scale)+' · '+dist+' from origin · '+(playing?fmt(rate):'0')+' '+unit+'/s';
 render();frames++;
 if(now-since>1500){
  const fps=1000*frames/(now-since);
  $('stats').textContent=fmt(fps)+' FPS · '+gpu.count+' points · '+sky.width+' × '+sky.height+(gpu.hdr?' · HDR':' · SDR');
  if(!$('quality').selectedIndex){
   slow=fps<27?Math.min(0,slow)-1:fps>48?Math.max(0,slow)+1:0;
   const l=Math.max(0,Math.min(2,level+(slow<=-2?-1:slow>=4?1:0)));
   if(level!==l){level=l;populate(object,level,gpu);slow=0}
  }
  since=now;frames=0;
 }
 requestAnimationFrame(frame);
}
function fail(msg){$('error').hidden=false;$('error').textContent=msg}
addEventListener('error',e=>fail(e.message));
try{init()}catch(err){fail(err.message)}
