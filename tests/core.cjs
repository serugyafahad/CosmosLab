const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const html=read('index.html');
const script=html.split('<script>')[1].split('</script>')[0];
new Function(script);
assert.equal(Buffer.from(script.match(/KERR="([^"]+)"/)[1],'base64').toString(),read('src/kerr.html'));
assert(!/<(?:script|link|img)[^>]+(?:href|src)=["']https?:/i.test(html));
const code=['physics','catalogue','camera','lab','generate','render'].map(p=>read('src/'+p+'.js')).join('\n');
new Function('assert',code+`
function near(a,b,tol=1e-8){assert(Math.abs(a-b)<tol,a+' vs '+b)}
near(rs(solar),2953.34,1);
near(orbitSpeed(solar,AU),29785,3);
near(period(solar,AU)/86400,365.25,.02);
near(expansion(0),1);
assert(expansion(-1)<1&&expansion(1)>1);
near(horizon(0),2);near(horizon(1),1);
assert(rotation(8,1)>rotation(8,0));
for(const e of [0,.0167,.967]){
 near(kepler(1,e,0)[0],1-e);
 for(const t of [-100,-.1,0,.1,2,100]){
  const [x,,z]=kepler(1,e,t);
  near((x+e)**2+z**2/(1-e**2),1);
  const E=Math.atan2(z/Math.sqrt(1-e**2),x+e);
  near(Math.sin(E-e*Math.sin(E)-t),0);
 }
}
for(const entry of experiments){
 const [,A,B,,f]=entry;
 for(const v of [A[2],A[3],A[5]])assert(Number.isFinite(f(v,B?.[5])));
}
for(const o of objects){
 const a=generate(o.kind,o.name,512);
 assert(a.every(Number.isFinite));assert.deepEqual(a,generate(o.kind,o.name,512));
}
const cam=camera();cam.target=[1e8,-1e6,2e5];
const center=project(cam.target,cam,800,600);
near(center[0],400);near(center[1],300);
cam.free=true;
const eye=()=>plus(cam.target,axes(cam)[2],-cam.d);
const start=eye();turn(cam,100,300);
eye().forEach((v,i)=>near(v,start[i],1e-6));
near(dot(axes(cam)[0],axes(cam)[2]),0);
assert.equal(distanceText(auLY),'1 AU');
assert.equal(distanceText(1e9),'1 Gly');
console.log(objects.length,'destinations,',experiments.length,'experiments, numerical, packaging and camera checks passed');
`)(assert);
