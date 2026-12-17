// Exercise the generated script with DOM and GL test doubles. Browser tests cover real APIs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
let frame,job;
const gl=new Proxy({
 getProgramParameter:(_,k)=>k==='ACTIVE_UNIFORMS'?0:true,
 getShaderParameter:()=>true,
 getExtension:()=>null,
 checkFramebufferStatus:()=>'FRAMEBUFFER_COMPLETE',
},{get:(o,k)=>o[k]??(typeof k==='string'&&k.toUpperCase()===k?k:()=>{})});
const dom={};
dom.out0=node();dom.out1=node();
function node(){
 return {value:'0',hidden:true,style:{},append(){},replaceChildren(){},addEventListener(){},focus(){},classList:{toggle(){}},
 getContext:()=>gl,click(){this.onclick?.()},set innerHTML(s){
  for(const m of s.matchAll(/id="(slide\d)"[^>]+value="([^"]+)"/g))dom[m[1]]={value:m[2]};
 }};
}
for(const m of html.matchAll(/ id="([^"]+)"/g))dom[m[1]]=node();
dom.rate.value='1×';dom.query.value='';dom.labels.checked=true;dom.hud.hidden=false;
const env=vm.createContext({console,innerWidth:800,innerHeight:600,addEventListener(){},requestAnimationFrame:f=>frame=f,
 setTimeout:f=>job=f,clearTimeout(){},document:{createElement:node,getElementById:k=>dom[k],querySelectorAll:()=>[]}});
vm.runInContext(html.split('<script>')[1].split('</script>')[0],env);
assert.equal(dom.error.textContent,undefined);
job();frame(30);
for(let i=0;i<11;i++){
 dom.experiment.value=String(i);dom.experiment.onchange();assert(!dom.answer.textContent.includes('NaN'));
}
for(let i=0;i<28;i++){
 if(vm.runInContext('objects['+i+'].kind==="kerr"',env))continue;
 vm.runInContext('travel(objects['+i+'])',env);job();frame(i*90+50);
 assert.equal(dom.name.textContent,vm.runInContext('objects['+i+'].name',env));
}
console.log('Standalone script initialized and exercised 26 explorer entries with test doubles');

const run=code=>vm.runInContext(code,env);
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' versus '+b);
const wheel=deltaY=>dom.sky.onwheel({deltaY,deltaMode:0,clientX:610,clientY:208,preventDefault(){}});
run("travel(findObject('Milky Way'))");job();
run('playing=false');
let now=3000;
function tick(n){while(n--)frame(now+=16)}
run('const anchor=filmPoint(610,208,800,600),basis=axes(cam),point=plus(plus(cam.target,basis[0],cam.d*anchor[0]),basis[1],cam.d*anchor[1])');
for(const dir of [-1,1]){
 for(let i=0;i<15;i++)wheel(dir*100);
 for(let i=0;i<90;i++){
  tick(1);
  const [x,y]=run('project(point,cam,800,600)');
  near(x,610);near(y,208);
 }
}
near(run('cam.lens[0]'),1);
wheel(-100);tick(1);
const peak=run('cam.lens[0]');
wheel(100);tick(1);
assert(run('cam.lens[0]')<peak);
dom.fit.click();tick(100);
near(run('cam.lens[0]'),1);
dom.sky.setPointerCapture=()=>{};
const touch=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY});
const yaw=run('cam.yaw');
dom.sky.onpointerdown(touch(1,300,300));
dom.sky.onpointerdown(touch(2,500,300));
dom.sky.onpointermove(touch(2,700,300));
near(run('cam.lens[0]'),2);
near(run('project([0,0,0],cam,800,600)[0]'),500);
dom.sky.onpointerup(touch(2,700,300));
dom.sky.onpointermove(touch(1,301,312));
dom.sky.onpointerup(touch(1,301,312));
near(run('cam.yaw'),yaw);
near(run('cam.pitch'),.48);
run("travel(findObject('Solar System'))");job();
dom.follow.value='Earth';dom.follow.onchange();run('playing=true');
for(let i=0;i<40;i++)wheel(-1000);
tick(130);
near(run('cam.lens[0]'),512);
for(const direction of [-1,1]){
 run('direction='+direction);tick(5);
 const [x,y]=run("project(orbitAt('Earth',t),cam,800,600)");
 near(x,400);near(y,300);
}
console.log('Wheel round trip, reversal, pinch, release and 512× orbit tracking passed');
