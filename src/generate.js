// Interleaved xyz, linear RGB, sprite radius, angular rate and group.
function generate(kind,name,N){
  let seed=7321;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)+.5)/4294967296;
  const tau=2*Math.PI,g=()=>Math.sqrt(-2*Math.log(rand()))*Math.cos(tau*rand());
  const out=new Float32Array(N*9);
  for(let i=0;i<N;i++){
    let x,y,z,r,t=rand()*tau,s=rand(),color,size=1,rate=0,id=0;
    if(i%9===0||['body','star','pulse','system'].includes(kind)){
      r=8+rand()*4;y=2*rand()-1;
      x=r*Math.sqrt(1-y*y)*Math.cos(t);z=r*Math.sqrt(1-y*y)*Math.sin(t);y*=r;
      size=1+4*s**9;color=[.48,.61,.88];id=9;
    }else if(['disk','pair','group'].includes(kind)){
      const second=kind!=='disk'&&s<.44;
      id=second?2:1;
      const arms=second||name==='Andromeda'?2:4;
      r=Math.min(1.6,-.163*Math.log(rand()*rand()))+.001;
      const bulge=rand()<.19;
      if(bulge)r*=.29;
      else if(rand()<.79)t=Math.floor(rand()*arms)*tau/arms+4.3*Math.log(r+.105)+g()*.16;
      x=r*Math.cos(t);z=r*Math.sin(t);y=g()*(bulge?.047:.013+r*.016);
      if(bulge)z*=.61;
      const dust=!bulge&&Math.cos(arms*(t-4.3*Math.log(r+.105)+.24))>.68;
      const T=bulge?4300:rand()<.32?3500+rand()*2000:7500+rand()*12000;
      color=T<5500?[1,.36+(T-3500)/7000,.15]:[.21+3500/T,.59,1];
      size=1.4+rand()*2+7*rand()**16;
      if(rand()<.026&&!bulge){size=14+rand()*40;color=rand()<.24?[.32,.03,.09]:[.038,.084,.18]}
      const L=(dust?.13:1)*(.28+rand()*.58);
      color=color.map(v=>v*L);
      rate=rotation(r*15.33)/ (r*15.33)*.0010227;
      if(kind==='group'){x=x*.14+(second?.5:-.5);z*=.14;y*=.14}
      if(second)[z,y]=[z*.6-y*.8,y*.6+z*.8];
    }else if(kind==='web'){
      const node=k=>[Math.sin(71*k),Math.sin(39*k),Math.cos(92*k)].map(v=>v*.57);
      const j=1+Math.floor(rand()*105),a=node(j),b=node(j+1);
      [x,y,z]=a.map((v,k)=>v+(b[k]-v)*s**2+.018*g());
      size=1+rand()*3;color=[.22,.45,.72];
    }else{
      r=(kind==='field'?.53:.235);
      x=g()*r;y=g()*r;z=g()*r;
      const T=2800+rand()**3*16000;
      color=T<4800?[1,.52,.26]:[.37,.65,1];size=1+rand()**6*7;
      if(kind==='cloud'&&s<.94){
        const braid=Math.sin(12*x+6*z)+.43*Math.sin(35*x+9*z);
        y=y*.56+.14*braid+.05*Math.cos(15*z);
        x+=.08*Math.sin(14*y+6*z);
        size=14+rand()**2*45;
        color=(y>x*.7?[.095,.011,.043]:[.009,.048,.075]).map(v=>v*(.15+rand()));
      }
    }
    out.set([x,y,z,...color,size,rate,id],9*i);
  }
  return out;
}
