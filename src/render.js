const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 tint;
layout(location=2) in vec3 meta;
uniform vec2 res;
uniform mat3 basis;
uniform vec3 lens;
uniform vec3 target;
uniform float d,clock,stretch,drift,gain;
out vec3 rgb;
out float soft;
void main(){
 vec3 p=pos;
 // Resolve a small, repeatable association around each distant stellar sample.
 // Use a stable integer hash so zooming back reveals exactly the same neighbours.
 float reveal=1.;
 if(gl_InstanceID>0){
   if(meta.z==9.||meta.x>13.){gl_Position=vec4(3.,3.,0.,1.);gl_PointSize=1.;rgb=vec3(0.);soft=0.;return;}
   uint id=uint(gl_VertexID)*19u+uint(gl_InstanceID);
   uvec3 h=id*uvec3(2654435761u,2246822519u,3266489917u);
   h=(h^(h>>16u))*2246822519u;
   float threshold=2.+float(gl_InstanceID)*1.5;
   reveal=smoothstep(threshold,threshold+3.,lens.x);
   p+=(vec3(h&65535u)/65535.-.5)*vec3(.037,.009,.037);
 }
 float a=meta.y*clock;
 p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
 if(meta.z!=9.){
   p*=stretch;
   if(drift>-90.){
     float k=meta.z==2.?1.:-1.;
     p.x*=1.+.5*exp(-drift*drift);
     p.xz+=k*vec2(drift,.28);
   }
 }
 vec3 q=(p-target)*basis;
 q.z+=d;
 float f=1.08*min(res.x,res.y);
 gl_Position=vec4(2.*(q.xy-lens.yz*q.z)*f*lens.x/res,0.,q.z);
 if(q.z<.001||any(greaterThan(abs(gl_Position.xy),vec2(q.z*1.35))))gl_Position=vec4(3.,3.,0.,1.);
 soft=step(13.,meta.x);
 float zoom=meta.z==9.?1.:clamp(2.65/max(q.z,.01),.55,4.);
 // Keep stellar cores compact. Increase gas footprint more slowly than angular size.
 float magnify=mix(pow(lens.x,.21),pow(lens.x,.58),soft);
 gl_PointSize=clamp(meta.x*zoom*max(.65,f/820.)*magnify,1.6,145.);
 rgb=tint*(meta.z==9.?1.:gain)*mix(1.,.4,soft);
 if(gl_InstanceID>0){
   gl_PointSize=clamp(gl_PointSize*.38,1.6,5.);
   rgb*=.46*reveal;
 }
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 rgb;in float soft;out vec4 result;
void main(){
 vec2 v=gl_PointCoord*2.-1.;
 float r=dot(v,v);
 float flux=mix(exp(-11.*r)+.09*exp(-3.*r),exp(-5.*r),soft);
 result=vec4(rgb*flux,1.);
}`;
const quad=`#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`;
const composite=`#version 300 es
precision highp float;
uniform sampler2D scene;
uniform vec2 res;
uniform mat3 basis;
uniform vec3 lens;
uniform vec3 target,base;
uniform float d,clock,shadow;
uniform int mode;
out vec4 result;
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 a=vec2(0.);
 for(int j=0;j<2;j++){
 vec3 k=i+vec3(0.,0.,float(j));
 a[j]=mix(mix(hash(k),hash(k+vec3(1,0,0)),f.x),mix(hash(k+vec3(0,1,0)),hash(k+vec3(1,1,0)),f.x),f.y);
 }
 return mix(a.x,a.y,f.z);
}
void main(){
 vec2 uv=gl_FragCoord.xy/res,p=(gl_FragCoord.xy-.5*res)/(1.08*min(res.x,res.y));
 p=p/lens.x+lens.yz;
 vec3 color=texture(scene,uv).rgb;
 vec2 h=2./res;
 color+=.073*(texture(scene,uv+h).rgb+texture(scene,uv-h).rgb+
 texture(scene,uv+vec2(h.x,-h.y)).rgb+texture(scene,uv+vec2(-h.x,h.y)).rgb);
 color+=vec3(.001,.0025,.006)*(1.-.8*length(uv-.5));
 if(mode>0){
 vec3 ray=basis*normalize(vec3(p,1.)),o=target-basis[2]*d;
 float b=dot(o,ray);vec3 normalOffset=cross(o,ray);float l=dot(normalOffset,normalOffset);
 bool star=mode==2||mode==5;
 if(b<0.&&l<1.){
 vec3 n=normalize(o-ray*(b+sqrt(1.-l)));
 float a=clock*.2;
 vec3 q=n;q.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz;
 float v=.55*noise(q*5.)+.25*noise(q*13.)+.13*noise(q*41.)+.07*noise(q*115.);
 // Continuous, world-locked octaves reveal fine terrain at close range.
 float detail=0.;
 if(lens.x>1.){
   detail=smoothstep(1.,5.,lens.x)*(noise(q*245.)-.5);
   if(lens.x>4.)detail+=.55*smoothstep(4.,16.,lens.x)*(noise(q*820.)-.5);
   if(lens.x>12.)detail+=.3*smoothstep(12.,45.,lens.x)*(noise(q*2600.)-.5);
   v+=.072*detail;
 }
 vec3 albedo=base*(.5+v);
 if(mode==3){
 albedo=mix(vec3(.012,.096,.31)*(1.+.24*detail),vec3(.14,.32,.12)+v*.16+.09*detail,smoothstep(.49,.51,v));
 albedo=mix(albedo,vec3(.94),smoothstep(.82,.97,abs(n.y))+.6*smoothstep(.55,.72,noise(q*10.)+.12*detail));
 }
 if(mode==4)albedo*=.8+.23*sin(n.y*86.+v*5.);
 vec3 sun=normalize(vec3(-1.,.48,.57));
 float light=max(0.,dot(n,sun));
 if(shadow>0.)light*=smoothstep(.14,.19,length(cross(n-vec3(0.,shadow-1.,1.),sun)));
 color=albedo*(.022+light*1.6);
 if(mode==3||mode==4)color+=vec3(.13,.46,1.)*pow(l,4.)*light;
 if(star)color=base*(.6+2.*pow(v,2.)+noise(q*80.)+.35*detail)*(1.6-l);
 }else if(b<0.){
 if(star)color+=base*(.36*exp(-3.*(l-1.))+.7*exp(-20.*(l-1.)));
 if(mode==3||mode==4)color+=vec3(.13,.42,.86)*exp(-54.*(l-1.))*.39;
 }
 if(mode==5)color+=base*exp(-1300.*pow(abs(p.x-.2*p.y*sin(clock)),2.))*.75;
 }
 result=vec4(pow(1.-exp(-color*1.45),vec3(.49)),1.);
}`;
function renderer(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false});
 if(!gl)throw Error('WebGL 2 unavailable. Enable hardware acceleration or try another browser.');
 function link(v,f){
  const p=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(p,s);gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={};
  for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
   const key=gl.getActiveUniform(p,i).name;u[key]=gl.getUniformLocation(p,key);
  }
  return {p,u};
 }
 const dots=link(vertex,fragment),post=link(quad,composite);
 const buf=gl.createBuffer(),fb=gl.createFramebuffer(),tex=gl.createTexture();
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
 gl.bindTexture(gl.TEXTURE_2D,tex);
 for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 const hdr=!!gl.getExtension('EXT_color_buffer_float');
 let count=0,width=0,height=0;
 function draw(o,cam,t,quality,speed,eclipse){
  const w=Math.max(1,Math.round(innerWidth*quality)),h=Math.max(1,Math.round(innerHeight*quality));
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  if(width!==w||height!==h){
   canvas.width=width=w;canvas.height=height=h;gl.viewport(0,0,w,h);
   gl.texImage2D(gl.TEXTURE_2D,0,hdr?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete render target');
  }
  function use({p,u}){
   gl.useProgram(p);gl.uniform2f(u.res,w,h);gl.uniformMatrix3fv(u.basis,false,axes(cam).flat());
   gl.uniform3fv(u.lens,cam.lens);gl.uniform3fv(u.target,cam.target);gl.uniform1f(u.d,cam.d);gl.uniform1f(u.clock,t);
   return u;
  }
  gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  let u=use(dots);
  gl.uniform1f(u.gain,Math.sqrt(64000/Math.max(1,count)));
  gl.uniform1f(u.stretch,o.kind==='web'?expansion(t):1);
  gl.uniform1f(u.drift,o.kind==='pair'?Math.max(-80,-1.25+t*speed*.00003336):-100);
  // A seeded population prefix is representative at every distance.
  const fraction=cam.free?1:Math.max(.12,Math.min(1,5/cam.d));
  const disk=['disk','group','pair'].includes(o.kind);
  const extras=disk?Math.max(0,Math.min(quality<.8?4:8,Math.floor((cam.lens[0]-2)/1.5))):0;
  gl.drawArraysInstanced(gl.POINTS,0,Math.floor(count*fraction),1+extras);
  gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);u=use(post);
  gl.uniform3fv(u.base,o.color);gl.uniform1f(u.shadow,eclipse?1+.8*Math.sin(t):0);
  gl.uniform1i(u.mode,o.name==='Earth'?3:o.kind==='body'?(o.a>4&&o.e<.1?4:1):o.kind==='star'?2:o.kind==='pulse'?5:0);
  gl.drawArrays(gl.TRIANGLES,0,3);
 }
 return {gl,hdr,draw,upload(data){count=data.length/9;gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)},get count(){return count}};
}
