const TAU=2*Math.PI, G=6.67430e-11, c=299792458, solar=1.98847e30, AU=149597870700;
function kepler(a,e,mean){
  const m=mean%TAU;
  let E=e<.8?m:Math.sign(m)*Math.PI;
  for(let i=0;i<20;i++){
    const d=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E));
    E-=d;
    if(Math.abs(d)<1e-12)break;
  }
  return [a*(Math.cos(E)-e),0,a*Math.sqrt(1-e*e)*Math.sin(E)];
}
function rotation(r,halo=1){
  const x=r/18,y=r/3;
  const mass=6e10*(1-(1+y)*Math.exp(-y))+halo*7e11*(Math.log1p(x)-x/(1+x));
  return Math.sqrt(4.30091e-6*mass/r);
}
function expansion(gyr){
  const b=1.5*.06893*Math.sqrt(.685);
  return (Math.sinh(b*Math.max(.01,13.8+gyr))/Math.sinh(b*13.8))**(2/3);
}
const orbitSpeed=(M,r)=>Math.sqrt(G*M/r);
const period=(M,r)=>TAU*r/orbitSpeed(M,r);
const rs=M=>2*G*M/c**2;
const lifetime=m=>10*m**-2.5;
const horizon=a=>1+Math.sqrt(1-a*a);
