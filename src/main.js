const $=id=>document.getElementById(id);
const sky=$('sky'),overlay=$('overlay');
let gpu,object=objects[0],cam=camera(),level=1,t=0,playing=true,direction=1;
let transition=0,touring=false,stop=0,next=0,zoom=cam.lens.slice(),mode='Orbit';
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
 $('follow').value='';$('tracking').hidden=object.kind!=='system';
 if(object.kind==='body'||object.kind==='star'||object.kind==='pulse')cam.d=3.4;
 if(object.kind==='pair')cam.d=5.2;
 if(object.kind==='system')cam.pitch=1.05;
 if(object.kind==='disk')cam.d=2.04;
 if(object.name==='Andromeda')cam.pitch=.26;
 zoom=cam.lens.slice();
}
function travel(o,auto=false,saved=null){
 if(!auto)stopTour();
 pane();clearTimeout(transition);sky.style.opacity=1;overlay.style.opacity=1;
 if(o.kind==='kerr'){portal();return}
 sky.style.opacity=.04;overlay.style.opacity=0;
 transition=setTimeout(()=>{
  object=o;t=0;reset();
  if(saved){cam={...camera(),...saved.cam};zoom=cam.lens.slice();$('follow').value=cam.follow||'';t=saved.t;mode=saved.mode}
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
let tap=null,pinching=false,lastAnchor=null;
const centre=[0,0];
function screenPoint(x,y){return filmPoint(x,y,innerWidth,innerHeight)}
function pinch(){
 const [a,b]=[...fingers.values()];
 return {span:Math.hypot(a[0]-b[0],a[1]-b[1]),mid:screenPoint((a[0]+b[0])/2,(a[1]+b[1])/2)};
}
function magnify(factor,from=centre,to=from){
 stopTour();
 if(cam.follow)from=to=centre;
 // Start a changed anchor or direction at the current image, never a future frame.
 if(!lastAnchor||Math.hypot(from[0]-lastAnchor[0],from[1]-lastAnchor[1])>.003||
    (factor-1)*(zoom[0]-cam.lens[0])<0)zoom=cam.lens.slice();
 lastAnchor=to;
 zoom=lensStep(zoom,factor,from,to,object.kind==='system'?512:64);
}
function fitLens(){
 stopTour();zoom=[1,0,0];lastAnchor=null;
}
function release(e){
 fingers.delete(e.pointerId);
 if(!fingers.size)pinching=false;
 tap=null;
}
function init(){
 gpu=renderer(sky);lab();search();travel(object);
 document.querySelectorAll('[data-pane]').forEach(b=>b.onclick=()=>pane($(b.dataset.pane).hidden?b.dataset.pane:null));
 $('query').oninput=search;
 $('query').onkeydown=e=>{if(e.key==='Enter')$('entries').firstChild?.click()};
 $('hole').onclick=()=>travel(findObject('Sagittarius A*'));$('back').onclick=leave;
 $('home').onclick=()=>{stopTour();reset();t=0};
 $('follow').innerHTML='<option value="">Off</option>'+['Sun',...planets.map(p=>p[0])].map(n=>'<option>'+n+'</option>').join('');
 $('follow').onchange=()=>{
  const name=$('follow').value;
  reset();stopTour();cam.follow=name;$('follow').value=name;
  if(name){mode='Following '+name;cam.target=orbitAt(name,t)}
  pane();
 };
 $('zoomIn').onclick=()=>magnify(1.5);
 $('zoomOut').onclick=()=>magnify(1/1.5);
 $('fit').onclick=fitLens;
 $('orbit').onclick=reset;
 $('wider').onclick=()=>travel(findObject(parentScene[object.name]));
 $('closer').onclick=()=>travel(findObject(nextScale(object)));
 $('free').onclick=()=>{cam.follow='';$('follow').value='';cam.free=true;mode='Flight'};
 $('surface').onclick=()=>{reset();cam.d=1.003;turnSurface();pane()};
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
 sky.onwheel=e=>{
  e.preventDefault();
  if(e.deltaY)magnify(wheelScale(e.deltaY,e.deltaMode,innerHeight,e.ctrlKey),screenPoint(e.clientX,e.clientY));
 };
 sky.onpointerdown=e=>{
  if(fingers.size>=2)return;
  pane();stopTour();sky.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  pinching=fingers.size===2;tap=pinching?null:[e.clientX,e.clientY];
  zoom=cam.lens.slice();lastAnchor=null;
 };
 sky.onpointermove=e=>{
  const p=fingers.get(e.pointerId);if(!p)return;
  const old=fingers.size===2?pinch():null;
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(old){
   const now=pinch();
   if(Math.min(old.span,now.span)>10){
    magnify(now.span/old.span,old.mid,now.mid);
    cam.lens=zoom.slice();
   }
  }else if(!pinching){
   if(tap&&Math.hypot(tap[0]-e.clientX,tap[1]-e.clientY)<5)return;
   const start=tap||p;tap=null;
   if(e.shiftKey&&!cam.follow){
    magnify(1,screenPoint(...start),screenPoint(e.clientX,e.clientY));
    cam.lens=zoom.slice();
   }else turn(cam,e.clientX-start[0],e.clientY-start[1]);
  }
 };
 sky.onpointercancel=sky.onlostpointercapture=e=>{if(fingers.has(e.pointerId))release(e)};
 sky.onpointerup=e=>{
  if(!fingers.has(e.pointerId))return;
  if(tap&&Math.hypot(tap[0]-e.clientX,tap[1]-e.clientY)<5){
   const dist=([x,y])=>Math.hypot(x-e.clientX,y-e.clientY);
   const h=hits.sort((a,b)=>dist(a)-dist(b))[0];if(h&&dist(h)<21)travel(findObject(h[2]));
  }
  release(e);
 };
 addEventListener('keydown',e=>{
  if(!$('portal').hidden)return;
  if(e.key==='Escape'){pane();cinematic(false);stopTour();document.activeElement.blur();return}
  if(e.target.matches('input,select')||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();keys.add(k);
  if(k==='+'||k==='=')magnify(1.25);
  if(k==='-')magnify(.8);
  if(k==='0')fitLens();
  if(k==='/'){e.preventDefault();pane('atlas')}
  if(k===' '){e.preventDefault();if(!e.repeat)$('pause').click()}
  if(k==='h')cinematic(!$('hud').hidden);
 });
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>{keys.clear();fingers.clear();tap=null;pinching=false});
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
 if(cam.follow)cam.target=orbitAt(cam.follow,t);
 cam.lens=easeLens(cam.lens,zoom,dt);
 $('fit').textContent=Number(cam.lens[0].toPrecision(3))+'×';
 const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
 const dx=axis('d','a'),dz=axis('w','s'),x=axis('arrowright','arrowleft'),y=axis('arrowup','arrowdown');
 if(dx||dz||x||y){
  stopTour();
  if(dx||dz){cam.follow='';$('follow').value='';cam.free=true;mode='Flight'}
  turn(cam,x*dt*220,y*dt*220);
  const [right,,forward]=axes(cam),v=dt/Math.max(1,cam.lens[0])*10**Number($('speed').value);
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
  if(!$('quality').selectedIndex&&!pinching&&Math.abs(cam.lens[0]-zoom[0])<.0001){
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
