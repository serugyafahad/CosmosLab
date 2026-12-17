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
