"""Linux optional surfaceless GLES3 shader check. Run from the project root."""
import ctypes as C
import subprocess, json, os
os.environ['EGL_PLATFORM']='surfaceless'
egl=C.CDLL('libEGL.so.1')
gl=C.CDLL('libGLESv2.so.2')
ptr=C.c_void_p
def handle(f,*args):
    f.restype=ptr
    p=f(*args)
    assert p,f
    return ptr(p)
def ints(*args):
    return (C.c_int*len(args))(*args)
display=handle(egl.eglGetDisplay,None)
assert egl.eglInitialize(display,None,None)
config=ptr()
assert egl.eglChooseConfig(display,ints(0x3033,1,0x3040,64,0x3038),C.byref(config),1,C.byref(C.c_int()))
context=handle(egl.eglCreateContext,display,config,None,ints(0x3098,3,0x3038))
surface=handle(egl.eglCreatePbufferSurface,display,config,ints(0x3057,960,0x3056,600,0x3038))
assert egl.eglMakeCurrent(display,surface,surface,context)
gl.glGetString.restype=C.c_char_p
print(gl.glGetString(0x1F01))
programs=[]
for i,pair in enumerate(json.loads(subprocess.check_output(['node','tests/shaders.cjs']))):
    program=gl.glCreateProgram()
    for kind,source in zip([0x8b31,0x8b30],pair):
        shader=gl.glCreateShader(kind)
        gl.glShaderSource(shader,1,C.byref(C.c_char_p(source.encode())),None)
        gl.glCompileShader(shader)
        status=C.c_int()
        log=C.create_string_buffer(4096)
        gl.glGetShaderiv(shader,0x8b81,C.byref(status))
        gl.glGetShaderInfoLog(shader,4096,None,log)
        assert status.value,(i,log.value)
        gl.glAttachShader(program,shader)
        gl.glDeleteShader(shader)
    gl.glLinkProgram(program)
    gl.glGetProgramiv(program,0x8b82,C.byref(status))
    gl.glGetProgramInfoLog(program,4096,None,log)
    assert status.value,(i,log.value)
    programs.append(program)
print(len(programs),'GLSL ES program variants linked')
