exec(open('tests/mesa.py').read())
import time
def gen(f):
 a=C.c_uint();f(1,C.byref(a));return a.value
def uni(k,*a):
 loc=gl.glGetUniformLocation(prog,k.encode())
 if len(a)==9:gl.glUniformMatrix3fv(loc,1,0,(C.c_float*9)(*a))
 elif k=='mode':gl.glUniform1i(loc,*a)
 else:getattr(gl,'glUniform%df'%len(a))(loc,*map(C.c_float,a))
def setup(i):
 global prog
 prog=programs[i];gl.glUseProgram(prog)
 uni('lens',1,0,0);uni('basis',*axes);uni('d',2.04 if kind=='disk' else 3.4 if kind=='body' else 2.65);uni('res',960,600)
gl.glBindBuffer(34962,gen(gl.glGenBuffers))
texture=gen(gl.glGenTextures)
gl.glBindTexture(3553,texture)
gl.glTexImage2D(3553,0,0x881A,960,600,0,6408,5131,None)
gl.glTexParameteri(3553,10241,9729)
fb=gen(gl.glGenFramebuffers)
for kind,mode in [('disk',0),('body',3),('cloud',0)]:
 code=''.join(open('src/'+n+'.js').read() for n in ['physics','generate','catalogue','camera'])+';console.log(JSON.stringify(axes(camera()).flat()));process.stdout.write(Buffer.from(generate("'+kind+'","Milky Way",22000).buffer))'
 a,data=subprocess.check_output(['node','-e',code]).split(b'\n',1);axes=json.loads(a)
 gl.glBufferData(34962,len(data),data,35044)
 for i in range(3):
  gl.glEnableVertexAttribArray(i);gl.glVertexAttribPointer(i,3,5126,0,36,ptr(i*12))
 for step in range(13):
  gl.glBindFramebuffer(36160,fb);gl.glFramebufferTexture2D(36160,36064,3553,texture,0)
  assert gl.glCheckFramebufferStatus(36160)==36053
  gl.glClear(16384);gl.glEnable(3042);gl.glBlendFunc(1,1)
  setup(0);uni('stretch',1);uni('drift',-100);uni('gain',1.706)
  gl.glDrawArrays(0,0,22000)
  gl.glDisable(3042);gl.glBindFramebuffer(36160,0)
  setup(1);uni('base',.15,.46,.88);uni('mode',mode);gl.glDrawArrays(4,0,3)
  gl.glFinish();assert gl.glGetError()==0
  if step==0:start=time.monotonic()
 print(kind,12/(time.monotonic()-start))
 pixels=C.create_string_buffer(960*600*4)
 gl.glReadPixels(0,0,960,600,6408,5121,pixels)
 assert max(pixels.raw[::4])>200 and min(pixels.raw[::4])<60
