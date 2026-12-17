const fs=require('node:fs'),read=p=>fs.readFileSync('src/'+p,'utf8');
const source=read('kerr.html');
const k=source.slice(source.indexOf('const HEAD ='),source.indexOf('/* ───────────────────────────── GL plumbing'));
const programs=new Function(read('render.js')+';return [[vertex,fragment],[quad,composite]]')();
for(const on of [true,false]){
 const get=new Function('HDR','AF','GRID_FMT','gl',k+';return [FS_GAS,FS_SKY,FS_TRACE,FS_COARSE,FS_DOWN,FS_UP,FS_FINAL,FS_RESOLVE].map(f=>[VS,f])');
 programs.push(...get(on,on,+on,{RGBA32F:1}));
}
console.log(JSON.stringify(programs));
