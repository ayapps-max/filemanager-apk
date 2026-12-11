var token=localStorage.getItem('token');
var en=localStorage.getItem('lang')==='en';
document.getElementById('ttl').textContent=en?'Recent files':'Mpya karibuni';
async function api(path,opts){
  opts=opts||{};
  opts.headers=Object.assign({Authorization:'Bearer '+token},opts.headers||{});
  var r=await fetch('/api/v1'+path,opts);
  if(r.status===401){localStorage.removeItem('token');location.href='/';}
  return r;
}
function fmt(b){
  b=b||0;
  if(b<1024)return b+' B';
  if(b<1048576)return (b/1024).toFixed(1)+' KB';
  if(b<1073741824)return (b/1048576).toFixed(1)+' MB';
  return (b/1073741824).toFixed(1)+' GB';
}
async function openFile(f){
  var r=await api('/files/'+f.id+'/download');
  if(!r.ok){alert('Error '+r.status);return;}
  var b=await r.blob();
  var ext=(f.name.split('.').pop()||'').toLowerCase();
  var M={mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',ogg:'audio/ogg',aac:'audio/aac',flac:'audio/flac',mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime','3gp':'video/3gpp',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',pdf:'application/pdf',txt:'text/plain'};
  if(M[ext])b=new Blob([b],{type:M[ext]});
  var u=URL.createObjectURL(b);
  var t=String(f.mime_type||'')+' '+b.type;
  if(t.indexOf('image/')>=0||t.indexOf('pdf')>=0||t.indexOf('text/')>=0||t.indexOf('audio/')>=0||t.indexOf('video/')>=0){
    openViewer(u,f,t);
  }else{
    var a=document.createElement('a');
    a.href=u;a.download=f.name;
    document.body.appendChild(a);a.click();a.remove();
    api('/home/downloaded/'+f.id,{method:'POST'});
  }
}
async function load(){
  var r=await api('/home/all');
  var rows=await r.json();
  var box=document.getElementById('list');
  if(!rows.length){box.textContent=en?'No files':'Hakuna faili';return;}
  rows.forEach(function(f){
    var row=document.createElement('div');
    row.style.cssText='display:flex;align-items:center;gap:12px;padding:10px 4px;border-bottom:1px solid rgba(128,128,128,.25);cursor:pointer';
    var ic=document.createElement('b');
    ic.style.cssText='font-size:22px;min-width:30px;text-align:center';
    ic.innerHTML=(typeof icon==='function')?icon(f.mime_type):'';
    var info=document.createElement('div');
    info.style.cssText='min-width:0;flex:1';
    var nm=document.createElement('div');
    nm.textContent=f.name;
    nm.style.cssText='font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    var sub=document.createElement('div');
    sub.textContent=fmt(f.size_bytes)+(f.folder_name?' - '+f.folder_name:'');
    sub.style.cssText='font-size:12px;opacity:.65;margin-top:2px';
    info.append(nm,sub);
    row.append(ic,info);
    row.onclick=function(){window.__vlist=rows;openFile(f);};
    box.appendChild(row);
  });
}
load();
