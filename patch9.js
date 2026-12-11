const fs = require('fs');
const home = fs.readFileSync('public/home.html', 'utf8');
const k = home.indexOf('</head>');
const head = k > 0 ? home.slice(0, k + 7) : '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>';
const body = String.raw`
<body>
<div style="padding:12px 14px">
<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
<a href="/home.html" style="text-decoration:none;font-size:24px;color:inherit">&larr;</a>
<h3 id="ttl" style="margin:0"></h3>
</div>
<div id="list"></div>
</div>
<script>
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
  if(b<1024) return b+' B';
  if(b<1048576) return (b/1024).toFixed(1)+' KB';
  if(b<1073741824) return (b/1048576).toFixed(1)+' MB';
  return (b/1073741824).toFixed(1)+' GB';
}
async function openFile(f){
  var r=await api('/files/'+f.id+'/download');
  if(!r.ok){alert('Error '+r.status);return;}
  var b=await r.blob();
  var ext=(f.name.split('.').pop()||'').toLowerCase();
  var M={mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',ogg:'audio/ogg',aac:'audio/aac',flac:'audio/flac',mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime','3gp':'video/3gpp',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',pdf:'application/pdf',txt:'text/plain'};
  if(M[ext]) b=new Blob([b],{type:M[ext]});
  var u=URL.createObjectURL(b);
  var t=String(f.mime_type||'')+' '+b.type;
  if(t.indexOf('image/')>=0||t.indexOf('pdf')>=0||t.indexOf('text/')>=0||t.indexOf('audio/')>=0||t.indexOf('video/')>=0){
    window.open(u,'_blank');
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
    ic.style.cssText='font-size:22px;min-width:30

ls -la public/recent.html public/recentall.js
