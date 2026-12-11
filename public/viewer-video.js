(function(){
var ov=document.getElementById('vw');
if(!ov)return;
var $=function(i){return document.getElementById(i);};
var old=window.openViewer;
var topEl=ov.querySelector('.vt');
var topHTML=topEl.innerHTML;
var vid=null,ht=null,bri=1;
var st=document.createElement('style');
st.textContent='#vw.vm .vb{position:absolute;inset:0;background:#000}#vw.vm .vt,#vw.vm .vc{position:absolute;left:0;right:0;z-index:3;transition:opacity .25s}#vw.vm .vt{top:0;background:linear-gradient(rgba(0,0,0,.75),transparent)}#vw.vm .vc{bottom:0;background:linear-gradient(transparent,rgba(0,0,0,.85));padding-top:30px}#vw.vm.hid .vt,#vw.vm.hid .vc{opacity:0;pointer-events:none}#vw.vm .vt button,#vw.vm .vc button{background:none;padding:8px}#vw.vm .vc .vbig{background:#eee;color:#000;width:68px;height:68px;border-radius:50%;display:flex;align-items:center;justify-content:center;padding:0}#vw .vi{position:absolute;top:18%;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.7);padding:8px 16px;border-radius:20px;font-size:14px;z-index:4;display:none}#vw .vmenu{position:absolute;top:54px;right:10px;background:#eeeef6;border-radius:6px;z-index:5;padding:6px 0;display:none;min-width:240px;box-shadow:0 4px 16px rgba(0,0,0,.4)}#vw .vmenu button{display:block;width:100%;text-align:left;padding:14px 22px;background:none!important;border:0;color:#111!important;font-size:16px}';
document.head.appendChild(st);
var ind=document.createElement('div');
ind.className='vi';
ov.appendChild(ind);
var menu=document.createElement('div');
menu.className='vmenu';
ov.appendChild(menu);
function svg(p,s,f){return '<svg width="'+(s||24)+'" height="'+(s||24)+'" viewBox="0 0 24 24" fill="'+(f||'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var IC={
back:'<path d="M19 12H5m6-6l-6 6 6 6"/>',
share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.6M8.2 13.2l7.6 4.6"/>',
star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z"/>',
trash:'<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v6M14 11v6"/>',
more:'<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>',
b10:'<path d="M4 4v5h5"/><path d="M4.6 9A8 8 0 1112 20"/><text x="12" y="15.5" font-size="7" text-anchor="middle" fill="currentColor" stroke="none">10</text>',
f10:'<path d="M20 4v5h-5"/><path d="M19.4 9A8 8 0 1012 20"/><text x="12" y="15.5" font-size="7" text-anchor="middle" fill="currentColor" stroke="none">10</text>',
prev:'<path d="M6 5v14M19 5l-9 7 9 7z"/>',
next:'<path d="M18 5v14M5 5l9 7-9 7z"/>',
play:'<path d="M8 5l11 7-11 7z"/>',
pause:'<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
rot:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M3 9a9 9 0 013-4M21 15a9 9 0 01-3 4"/>'
};
function tm2(s){s=Math.floor(s||0);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function resetTop(){
  ov.className='';
  menu.style.display='none';
  ind.style.display='none';
  topEl.innerHTML=topHTML;
  $('vx').onclick=function(){history.back();};
}
function dl(u,f){
  var a=document.createElement('a');
  a.href=u;a.download=f.name;
  document.body.appendChild(a);a.click();a.remove();
}
function endV(){
  clearTimeout(ht);
  if(vid){vid.pause();vid.removeAttribute('src');vid.load();vid=null;}
  if(document.fullscreenElement){try{document.exitFullscreen();}catch(e){}}
  try{screen.orientation.unlock();}catch(e){}
}
window.addEventListener('popstate',endV);
function openV(u,f){
  endV();
  var safe=location.pathname.indexOf('safe')>=0;
  ov.className='vm';
  ov.style.display='flex';
  history.pushState({v:1},'');
  topEl.innerHTML='<button id="vx">'+svg(IC.back)+'</button><span style="flex:1"></span><button id="vsh">'+svg(IC.share)+'</button>'+(safe?'':'<button id="vst">'+svg(IC.star,24,f.starred?'currentColor':'none')+'</button><button id="vdl">'+svg(IC.trash)+'</button>')+'<button id="vmo">'+svg(IC.more)+'</button>';
  $('vx').onclick=function(){history.back();};
  $('vctl').innerHTML='<div class="vr" style="margin:0"><span id="vt1">00:00</span><input type="range" id="vs" min="0" max="1000" value="0"><span id="vt2">00:00</span><button id="vro">'+svg(IC.rot,22)+'</button></div><div class="vr" style="gap:14px;margin-top:8px"><button id="vb1">'+svg(IC.b10,34)+'</button><button id="vpv">'+svg(IC.prev,30)+'</button><button id="vp" class="vbig"></button><button id="vnx" style="opacity:.35">'+svg(IC.next,30)+'</button><button id="vf">'+svg(IC.f10,34)+'</button></div>';
  menu.innerHTML='<button id="mdl" style="display:none">Pakua</button><button id="mi" style="display:none">Maelezo</button><button id="mow">Open with</button><button id="mmv">Move to</button><button id="mcp">Copy to</button><button id="msf">Move to safe folder</button><button id="mfi">File info</button><button id="mspd">Playback speed &nbsp;•&nbsp; 1.0x</button>';
  var b=$('vbody');
  b.innerHTML='';
  b.style.touchAction='none';
  var el=document.createElement('video');
  el.preload='auto';el.style.background='#000';el.style.opacity='0';el.addEventListener('loadeddata',function(){el.style.opacity='1';});el.src=u;
  el.playsInline=true;
  el.volume=1;
  b.appendChild(el);
  vid=el;
  bri=parseFloat(localStorage.getItem('vbri')||'0.5');
  var dv=1,vmax=15,lastT=0,pend=null,warned=false;
  api('/device/volume').then(function(r){return r.ok?r.json():null;}).then(function(d){if(d&&d.max){dv=d.volume/d.max;vmax=d.max;}}).catch(function(){});
  function setDev(what,val){if(window.Android&&typeof window.Android.setVolume==="function"){try{if(what==="volume")window.Android.setVolume(val);else window.Android.setBrightness(val);}catch(e){}return;}
    clearTimeout(pend);
    var go=function(){
      lastT=Date.now();
      api('/device/'+what,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({value:val,max:vmax})}).then(function(r){
        if(!r.ok&&!warned){warned=true;say((what==='volume'?'Sauti ya simu haipatikani':'Mwanga wa simu haupatikani')+' ('+r.status+')');}
      }).catch(function(){});
    };
    pend=setTimeout(go,350);
  }
  var P=$('vp');
  function pi(){P.innerHTML=svg(el.paused?IC.play:IC.pause,34,'currentColor');}
  function T(){
    if(el.duration)$('vs').value=el.currentTime/el.duration*1000;
    $('vt1').textContent=tm2(el.currentTime);
    $('vt2').textContent=tm2(el.duration);
  }
  function show(){ov.classList.remove('hid');clearTimeout(ht);}
  function arm(){show();if(!el.paused)ht=setTimeout(function(){ov.classList.add('hid');},2500);}
  pi();
  el.ontimeupdate=T;
  el.onloadedmetadata=T;
  el.onplay=function(){pi();arm();};
  el.onpause=function(){pi();show();};
  P.onclick=function(){if(el.paused)el.play();else el.pause();};
  $('vb1').onclick=function(){el.currentTime=Math.max(0,el.currentTime-10);arm();};
  $('vf').onclick=function(){el.currentTime=el.currentTime+10;arm();};
  $('vpv').onclick=function(){el.currentTime=0;arm();};
  $('vs').oninput=function(){if(el.duration)el.currentTime=this.value/1000*el.duration;arm();};
  b.onclick=function(){
    if(ov.classList.contains('hid')){arm();}
    else{ov.classList.add('hid');clearTimeout(ht);}
    menu.style.display='none';
  };
  var sx=0,sy=0,mode=0,v0=1;
  function say(t){ind.textContent=t;ind.style.display='block';}
  b.ontouchstart=function(e){
    var t=e.touches[0];
    sx=t.clientX;sy=t.clientY;mode=0;
    v0=sx<b.clientWidth/2?dv:bri;
  };
  b.ontouchmove=function(e){
    var t=e.touches[0],dy=sy-t.clientY,dx=t.clientX-sx;
    if(!mode){
      if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx))mode=sx<b.clientWidth/2?1:2;
      else return;
    }
    var d=dy/(b.clientHeight*0.6);
    if(mode===1){
      dv=Math.max(0,Math.min(1,v0+d));setDev('volume',dv);
      say('Sauti '+Math.round(dv*100)+'%');
    }else{
      bri=Math.max(0.05,Math.min(1,v0+d*1.2));localStorage.setItem('vbri',String(bri));setDev('brightness',bri);
      say('Mwanga '+Math.round(bri*100)+'%');
    }
  };
  b.ontouchend=function(){setTimeout(function(){ind.style.display='none';},700);};
  $('vro').onclick=function(){if(window.Android&&typeof window.Android.rotate==="function"){window.__land=!window.__land;window.Android.rotate(window.__land);return;}
    if(document.fullscreenElement){
      try{screen.orientation.unlock();}catch(e){}
      document.exitFullscreen();
    }else{
      var r=(ov.requestFullscreen||ov.webkitRequestFullscreen).call(ov);
      if(r&&r.then)r.then(function(){return screen.orientation.lock('landscape');}).catch(function(){});
    }
    arm();
  };
  $('vsh').onclick=function(){
    fetch(u).then(function(r){return r.blob();}).then(function(bl){
      var fl=new File([bl],f.name,{type:bl.type});
      if(navigator.canShare&&navigator.canShare({files:[fl]}))return navigator.share({files:[fl],title:f.name});
      alert('Kushiriki hakuungwi na kivinjari hiki');
    }).catch(function(){});
    arm();
  };
  var sb=$('vst');
  if(sb)sb.onclick=function(){
    api('/home/star/'+f.id,{method:'POST'}).then(function(r){return r.json();}).then(function(d){
      sb.innerHTML=svg(IC.star,24,d.starred?'currentColor':'none');
    });
  };
  var db=$('vdl');
  if(db)db.onclick=function(){
    if(!confirm('Futa '+f.name+'?'))return;
    api('/files/'+f.id,{method:'DELETE'}).then(function(){
      history.back();
      setTimeout(function(){location.reload();},300);
    });
  };
  $('vmo').onclick=function(e){
    e.stopPropagation();
    menu.style.display=menu.style.display==='block'?'none':'block';
  };
  $('mdl').onclick=function(){menu.style.display='none';dl(u,f);};
  var __spd=[0.5,1,1.5,2],__si=1;
function __tt(t){try{window.Android.toast(t);}catch(e){}}
['mow','mmv','mcp','msf'].forEach(function(id){$(id).onclick=function(){menu.style.display='none';__tt('Inakuja hivi karibuni');};});
$('msf').onclick=function(){menu.style.display='none';try{sessionStorage.setItem('moveToSafe',JSON.stringify({ids:[f.id],t:Date.now()}));}catch(e){}location.href='/safe.html';};
var __pk=function(mode){
menu.style.display='none';
var tk=localStorage.getItem('token')||'x';
var pth=[{id:null,name:'Home'}];
var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;background:#fff;color:#111;z-index:2147483200;overflow-y:auto';
var hd=document.createElement('div');hd.style.cssText='display:flex;gap:8px;align-items:center;padding:10px;position:sticky;top:0;background:#eeeef6';
var bk=document.createElement('button');bk.textContent='\u2190';
var tt=document.createElement('b');tt.style.cssText='flex:1;font-size:15px';
var cn=document.createElement('button');cn.textContent='X';
hd.append(bk,tt,cn);
var ls=document.createElement('div');ls.style.cssText='padding:0 12px 90px';
var gb=document.createElement('button');gb.textContent=mode==='move'?'Move here':'Copy here';
gb.style.cssText='position:fixed;left:12px;right:12px;bottom:16px;padding:14px;background:#0B7A47;color:#fff;border:0;border-radius:12px;font-size:16px';
o.append(hd,ls,gb);document.body.appendChild(o);
function cu(){return pth[pth.length-1];}
async function dr(){
tt.textContent=pth.map(function(p){return p.name;}).join(' > ');
ls.innerHTML='';
var fl=[];
try{var r=await fetch('/api/v1/folders'+(cu().id?'?parent='+cu().id:''),{headers:{Authorization:'Bearer '+tk}});fl=r.ok?await r.json():[];}catch(e){}
if(!Array.isArray(fl))fl=[];
fl.sort(function(x,y){return String(x.name).localeCompare(String(y.name));});
if(!fl.length){var em=document.createElement('p');em.textContent='Hakuna folda hapa';ls.appendChild(em);}
fl.forEach(function(q){var d=document.createElement('div');d.textContent='\uD83D\uDCC1 '+q.name;d.style.cssText='padding:14px 8px;border-bottom:1px solid #ddd';d.onclick=function(){pth.push({id:q.id,name:q.name});dr();};ls.appendChild(d);});
}
bk.onclick=function(){if(pth.length>1){pth.pop();dr();}else{o.remove();}};
cn.onclick=function(){o.remove();};
gb.onclick=async function(){
var id=cu().id;o.remove();
try{
var r2=await fetch('/api/v1/files/'+f.id+(mode==='move'?'':'/copy'),{method:mode==='move'?'PATCH':'POST',headers:{Authorization:'Bearer '+tk,'Content-Type':'application/json'},body:JSON.stringify({folder_id:id})});
if(r2.ok){__tt(mode==='move'?'Imehamishwa':'Imenakiliwa');if(mode==='move'){history.back();setTimeout(function(){try{if(typeof loadHome==='function')loadHome();else if(typeof Load==='function')Load();else location.reload();}catch(e){location.reload();}},500);}}else{__tt('Imeshindwa');}
}catch(e){__tt('Imeshindwa');}
};
dr();
};
$('mmv').onclick=function(){__pk('move');};
$('mcp').onclick=function(){__pk('copy');};
$('mow').onclick=function(){menu.style.display='none';if(window.__sendToAndroid)window.__sendToAndroid(u,f,'open');else __tt('Imeshindwa');};
$('mspd').onclick=function(){__si=(__si+1)%__spd.length;var vv=document.querySelector('#vbody video');if(vv)vv.playbackRate=__spd[__si];$('mspd').innerHTML='Playback speed &nbsp;•&nbsp; '+__spd[__si].toFixed(1)+'x';};
$('mfi').onclick=function(){menu.style.display='none';var bx=document.createElement('div');bx.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:2147483100;display:flex;align-items:center;justify-content:center';var cd=document.createElement('div');cd.style.cssText='background:#eeeef6;color:#111;border-radius:16px;padding:20px;max-width:80%;word-break:break-all;font-size:15px;line-height:1.7';[['Jina',f.name],['Ukubwa',f.size_bytes?(f.size_bytes/1048576).toFixed(2)+' MB':''],['Aina',f.mime_type||'']].forEach(function(r){var d=document.createElement('div');d.textContent=r[0]+': '+r[1];cd.appendChild(d);});bx.appendChild(cd);bx.onclick=function(){bx.remove();};document.body.appendChild(bx);};
$('mi').onclick=function(){
    menu.style.display='none';
    alert(f.name+' | '+(f.size_bytes?(f.size_bytes/1048576).toFixed(2)+' MB':'')+' | '+(f.mime_type||''));
  };
  el.play();
}
window.openViewer=function(u,f,t){
  t=String(t||'');
  if(t.indexOf('video/')>=0)return openV(u,f);
  endV();
  resetTop();
  old(u,f,t);
  $('vd').onclick=function(){dl(u,f);};
};
})();

window.addEventListener('popstate', function () {
  if (window.Android && typeof window.Android.rotate === 'function' && window.__land) {
    window.__land = false;
    window.Android.rotate(false);
  }
});

(function () {
  var prevOV = window.openViewer, cur = null;
  window.__vopen = false;
  function vids() {
    if(!(window.__vlist&&window.__vlist.length)){try{window.__vlist=JSON.parse(sessionStorage.getItem("vl")||"[]");}catch(e){}}return (window.__vlist || []).filter(function (x) {
      return String(x.mime_type || '').indexOf('video/') === 0;
    });
  }
  function go(d) {
    var l = vids(), i = -1;
    for (var k = 0; k < l.length; k++) { if (cur && l[k].id === cur.id) { i = k; break; } }
    var n = l[i + d];
    if (i < 0) return;
    if (!n) {
      if (window.Android && window.Android.toast) window.Android.toast(d > 0 ? 'Hii ndiyo video ya mwisho' : 'Hii ndiyo video ya kwanza');
      return;
    }
    var land = window.__land;var cv=document.createElement('div');cv.style.cssText='position:fixed;inset:0;background:#000;z-index:2147483000';document.body.appendChild(cv);
    history.back();
    setTimeout(function () {
      if (typeof openFile === 'function') openFile(n);var tr=0;(function w(){var vv=document.querySelector('#vbody video');tr++;if((vv&&vv.readyState>=2)||tr>60){cv.remove();var vb=document.getElementById('vbody');if(vb&&vb.animate)vb.animate([{transform:'translateX('+(d>0?100:-100)+'%)'},{transform:'translateX(0)'}],{duration:260,easing:'ease-out'});}else{setTimeout(w,100);}})();
      if (land && window.Android && window.Android.rotate) { window.__land = true; window.Android.rotate(true); }
    }, 300);
  }
  window.__vgo = go;
  window.openViewer = function (u, f, t) {
    cur = f; window.__vopen = true;
    return prevOV.apply(this, arguments);
  };
  window.addEventListener('popstate', function () { window.__vopen = false; });
  var sx = 0, sy = 0, st = 0, ok = false;
  document.addEventListener('touchstart', function (e) {
    var t = e.touches[0];
    ok = window.__vopen && e.touches.length === 1 && !(e.target.tagName === 'INPUT');
    sx = t.clientX; sy = t.clientY; st = Date.now();
  }, true);
  document.addEventListener('touchend', function (e) {
    if (!ok) return;
    ok = false;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st < 700 && Math.abs(dx) > 90 && Math.abs(dy) < 60) go(dx < 0 ? 1 : -1);
  }, true);
})();

document.addEventListener('click', function (e) {
  var b = e.target.closest ? e.target.closest('button,div,span') : null;
  if (!b || !window.__vopen || !window.__vgo) return;
  var host = document.getElementById('vctl');
  if (!host || !host.contains(b)) return;
  var html = b.innerHTML || '';
  var id = b.id || '';
  if (id === 'vpv') {
    var v = document.querySelector('#vbody video');
    if (v && v.currentTime > 3) return;
    e.stopImmediatePropagation();
    window.__vgo(-1);
  }
}, true);

(function () {
  var prevOV2 = window.openViewer;
  window.openViewer = function () {
    var r = prevOV2.apply(this, arguments);
    setTimeout(function () {
      var n = document.getElementById('vnx');
      if (n) n.style.opacity = '1';
    }, 50);
    return r;
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('#vnx') : null;
    if (!b || !window.__vopen || !window.__vgo) return;
    e.stopImmediatePropagation();
    window.__vgo(1);
  }, true);
})();
