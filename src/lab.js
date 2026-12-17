const frac=(a,b)=>'<mfrac><mrow>'+a+'</mrow><mrow>'+b+'</mrow></mfrac>';
const root=x=>'<msqrt>'+x+'</msqrt>';
const math=x=>'<math display="block">'+x+'</math>';
const ratio=frac('<mi>rₛ</mi>','<mi>r</mi>');
const lapse=root('<mn>1</mn><mo>−</mo>'+ratio);
const solarMass=['Mass','M☉',1,100,1,10];
const radius=['Orbital radius','AU',.1,30,.1,1];
const gravity=frac('<mi>GM</mi>','<mi>r</mi>');
const compact=['Radius','rₛ',1.01,15,.01,3];
const radial=['Radius','kpc',.1,50,.1,8];
const halo=['Halo factor','×',0,3,.05,1];
const experiments=[
 ['Gravitational time dilation',compact,null,'τ / t',x=>Math.sqrt(1-1/x),
 frac('<mi>dτ</mi>','<mi>dt</mi>')+'<mo>=</mo>'+lapse,
 'Set spatial increments to zero in the Schwarzschild metric. Divide by c² dt² and take the positive root. Static observer compared with infinity.'],
 ['Schwarzschild radius',solarMass,null,'km',m=>rs(m*solar)/1000,
 '<mi>rₛ</mi><mo>=</mo>'+frac('<mn>2</mn><mi>GM</mi>','<msup><mi>c</mi><mn>2</mn></msup>'),
 'Set the Schwarzschild lapse squared to zero. Multiply by r and isolate the horizon radius. No spin.'],
 ['Black hole spin',['Spin','a*',0,.998,.001,.9],null,'GM/c²',horizon,
 '<mi>r₊</mi><mo>=</mo><mn>1</mn><mo>+</mo>'+root('<mn>1</mn><mo>−</mo><msup><mi>a*</mi><mn>2</mn></msup>'),
 'In gravitational radii set Δ = r² − 2r + a*² = 0. Complete the square and select the outer root. The Kerr scene has its own spin slider.'],
 ['Orbital velocity',radius,solarMass,'km/s',(x,m)=>orbitSpeed(m*solar,x*AU)/1000,
 '<mi>v</mi><mo>=</mo>'+root(gravity),
 'Balance GMm/r² with mv²/r. Cancel m and multiply by r. Take the square root for circular speed.'],
 ['Escape velocity',radius,solarMass,'km/s',(x,m)=>Math.SQRT2*orbitSpeed(m*solar,x*AU)/1000,
 '<mi>vₑ</mi><mo>=</mo>'+root('<mn>2</mn>'+gravity),
 'Set kinetic plus potential energy to zero at launch. Divide by mass and solve for the positive speed. Isolated Newtonian point mass.'],
 ['Planetary period',radius,solarMass,'days',(x,m)=>period(m*solar,x*AU)/86400,
 '<mi>P</mi><mo>=</mo>'+frac('<mn>2</mn><mi>πr</mi>',root(gravity)),
 'Divide circumference by circular speed. Substitute Newtonian gravity. For an ellipse replace radius by semimajor axis. Negligible companion mass.'],
 ['Gravitational redshift',compact,null,'z',x=>1/Math.sqrt(1-1/x)-1,
 '<mi>z</mi><mo>=</mo>'+frac('<mn>1</mn>',lapse)+'<mo>−</mo><mn>1</mn>',
 'Compare successive wave crests at rest and at infinity. Invert the clock ratio to get the wavelength ratio. Subtract unity.'],
 ['Galaxy rotation',radial,halo,'km/s',rotation,'<mi>v</mi><mo>=</mo>'+root(frac('<mi>GM(&lt;r)</mi>','<mi>r</mi>')),
 'Integrate disk and NFW halo densities. Add enclosed masses and use a spherical force approximation. Dotted line excludes halo.'],
 ['Dark matter',halo,radial,'km/s',(f,r)=>rotation(r,f),
 '<msup><mi>v</mi><mn>2</mn></msup><mo>=</mo><msup><mi>vᵦ</mi><mn>2</mn></msup><mo>+</mo><mi>f</mi><msup><mi>vₕ</mi><mn>2</mn></msup>',
 'Hold radius fixed. Scale halo mass by f and add the two radial accelerations. Multiply by radius to get squared speed.'],
 ['Stellar luminosity',['Mass','M☉',.5,2,.01,1],null,'L☉',x=>x**3.5,
 frac('<mi>L</mi>','<mi>L☉</mi>')+'<mo>=</mo><msup>'+frac('<mi>M</mi>','<mi>M☉</mi>')+'<mn>3.5</mn></msup>',
 'Use a local main-sequence power law normalized at the Sun. Divide available fuel proportional to mass by luminosity to estimate lifetime.'],
 ['Galaxy collisions',['Relative speed','km/s',50,1000,5,300],null,'Myr',v=>2.5/(v*.00006672),
 '<mi>t</mi><mo>=</mo>'+frac('<mi>Δx</mi>','<mi>v</mi>'),
 'Project 125,000 ly onto the approach axis. Divide by constant relative speed. This gives time to closest approach in Galaxy encounter. No dynamical friction.']
];
let encounterSpeed=300;
const fmt=x=>Number(x.toPrecision(5)).toString();
function lab(){
 const pick=$('experiment');
 pick.innerHTML=experiments.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('');
 pick.onchange=()=>{
  const [name,A,B,unit,fn,eq,why]=experiments[pick.value];
  $('vars').innerHTML=[A,B].filter(Boolean).map(([n,u,min,max,step,v],i)=>
   '<label>'+n+' <output id="out'+i+'"></output><input id="slide'+i+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+(n==='Mass'&&B?1:v)+'"></label>').join('');
  $('formula').innerHTML=math(eq)+why;
  function update(){

   const x=+$('slide0').value,y=B?+$('slide1').value:0;
   $('out0').textContent=x+' '+A[1];if(B)$('out1').textContent=y+' '+B[1];
   if(name==='Galaxy collisions')encounterSpeed=x;
   $('answer').textContent=fmt(fn(x,y))+' '+unit+(name==='Stellar luminosity'?' · ≈ '+fmt(lifetime(x))+' Gyr':'');
   $("formula").innerHTML=math(eq)+worked(+pick.value,x,y);
   const low=A[2],high=A[3],points=Array.from({length:181},(_,i)=>low+(high-low)*i/180);
   const max=Math.max(...points.map(v=>fn(v,y)))||1;
   const X=v=>42+229*(v-low)/(high-low),Y=v=>119-97*v/max;
   const line=f=>points.map(v=>X(v)+','+Y(f(v))).join(' ');
   $('plot').innerHTML='<path d="M42 14V119H275" stroke="#758498" fill="none"/>'+
    '<polyline fill="none" stroke="currentColor" points="'+line(v=>fn(v,y))+'"/>'+
    (name==='Galaxy rotation'?'<polyline stroke-dasharray="3 3" stroke="#ffbe81" fill="none" points="'+line(v=>fn(v,0))+'"/>':'')+
    '<circle fill="currentColor" r="3" cx="'+X(x)+'" cy="'+Y(fn(x,y))+'"/>'+
    '<g fill="currentColor" font-size="10"><text x="1" y="16">'+Number(max.toPrecision(3))+'</text><text x="46" y="12">'+unit+'</text><text x="25" y="119">0</text><text x="40" y="134">'+low+'</text><text x="119" y="134">'+A[1]+'</text><text x="251" y="134">'+high+'</text></g>';
  }
  $('vars').oninput=update;update();
 };
 pick.onchange();
}
function worked(index,x,y){
 const n=v=>'<mn>'+fmt(v)+'</mn>',mul='<mo>×</mo>';
 const inv=frac(n(1),n(x));
 const red=root(n(1)+'<mo>−</mo>'+inv);
 const gm=n(G)+mul+n(y)+mul+n(solar);
 const r=n(x)+mul+n(AU);
 const v=root(frac(gm,r));
 const rows=[
  [red,'Static clock ratio'],
  [frac(n(2)+mul+n(G)+mul+n(x)+mul+n(solar),n(c**2)+mul+n(1000)),'Convert metres to kilometres'],
  [n(1)+'<mo>+</mo>'+root(n(1)+'<mo>−</mo>'+n(x*x)),'Horizon in gravitational radii'],
  [frac(v,n(1000)),'Convert m/s to km/s'],
  [frac(root(n(2))+mul+v,n(1000)),'Convert m/s to km/s'],
  [frac(n(TAU)+mul+r,n(86400)+mul+v),'Convert seconds to days'],
  [frac(n(1),red)+'<mo>−</mo>'+n(1),'Dimensionless shift'],
  [root(n(rotation(x,0)**2)+'<mo>+</mo>'+n(y*(rotation(x,1)**2-rotation(x,0)**2))),'Disk and halo terms in (km/s)²'],
  [root(n(rotation(y,0)**2)+'<mo>+</mo>'+n(x*(rotation(y,1)**2-rotation(y,0)**2))),'Disk and halo terms in (km/s)²'],
  ['<msup>'+n(x)+n(3.5)+'</msup>','Relative to solar luminosity'],
  [frac(n(2.5),n(x)+mul+n(.00006672)),'Relative distance in disk radii divided by speed in radii/Myr']
 ];
 return '<p>1. '+experiments[index][6]+'</p>2. '+rows[index][1]+math(rows[index][0])+'3. '+$('answer').textContent;
}
