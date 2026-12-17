const levels=[[22000,.63],[48000,.85],[90000,1],[160000,1.4]];
let worker,workerURL;
function populate(o,level,gpu){
 if(worker){worker.terminate();URL.revokeObjectURL(workerURL);worker=null}
 let n=levels[level][0];
 if(['star','pulse','body','system','field'].includes(o.kind))n=12000;
 if(o.kind==='cloud')n=Math.min(n,28000);
 const args=[o.kind,o.name,n];
 function fallback(){gpu.upload(generate(...args))}
 try{
  workerURL=URL.createObjectURL(new Blob([rotation.toString(),generate.toString(),
    'onmessage=e=>{const a=generate(...e.data);postMessage(a,[a.buffer])}'],{type:'text/javascript'}));
  const job=worker=new Worker(workerURL);
  job.onmessage=e=>{if(job===worker)gpu.upload(e.data)};
  job.onerror=e=>{e.preventDefault();if(job===worker)fallback()};
  job.postMessage(args);
 }catch{fallback()}
}
function portal(){
 $('portal').hidden=false;
 const frame=document.createElement('iframe');
 frame.title='Kerr geodesic simulation';frame.allowFullscreen=true;
 frame.srcdoc=decodeURIComponent(escape(atob(KERR)));
 $('portal').append(frame);frame.focus();
}
function leave(){
 const frame=document.querySelector('iframe');
 frame?.contentDocument?.querySelector('canvas#view')?.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
 frame?.remove();$('portal').hidden=true;
}
