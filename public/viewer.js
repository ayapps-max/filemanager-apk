(function(){
var st=document.createElement('style');
st.textContent='#vw{position:fixed;inset:0;z-index:9999;background:#000;color:#fff;display:none;flex-direction:column;font-family:system-ui,sans-serif}#vw .vt{display:flex;align-items:center;gap:8px;padding:10px 12px;background:rgba(0,0,0,.7)}#vw .vt b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}#vw .vb{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:auto}#vw button{background:rgba(255,255,255,.16);color:#fff;border:0;border-radius:14px;padding:10px 14px;font-size:15px}#vw .vc{padding:10px 12px 18px;background:rgba(0,0,0,.7)}#vw .vr{display:flex;align-items:center;gap:8px;justify-content:center;margin-top:8px}#vw input[type=range]{flex:1;width:100%;accent-color:#3DDC8B}#vw video{max-width:100%;max-height:100%}#vw pre{white-space:pre-wrap;word-break:break-word;padding:14px;margin:0;width:100%;font-size:14px;align-self:flex-start}';
document.head.appendChild(st);
var ov=document.createElement('div');
ov.id='vw';
ov.innerHTML='<div class="vt"><button id="vx">&larr;</button><b id="vn"></b><button id="vd">&darr;</button></div><div class="vb" id="vbody"></div><div class="vc" id="vctl"></div>';
document.body.appendChild(ov);
var $=function(i){return document.getElementById(i);};
var cur=null,curU='',curN='';
function tm(s){s=Math.floor(s||0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function shut(){
  if(cur&&cur.pause)cur.pause();
  cur=null;
  $('vbody').innerHTML='';
  $('vbody').removeAttribute('style');
  $('vctl').innerHTML='';
  ov.style.display='none';
}
$('vx').onclick=function(){history.back();};
window.addEventListener('popstate',function(){if(ov.style.display==='flex')shut();});
$('vd').onclick=function(){var a=document.createElement('a');a.href=curU;a.download=curN;document.body.appendChild(a);a.click();a.remove();};
function media(el,isVideo){
  var c=$('vctl');
  c.innerHTML='<input type="range" id="vs" min="0" max="1000" value="0"><div class="vr"><span id="vt1">0:00</span><span style="flex:1"></span><span id="vt2">0:00</span></div><div class="vr"><button id="vb1">-10</button><button id="vp">&#9654;</button><button id="vf">+10</button><button id="vsp">1x</button><button id="vfs">&#9974;</button></div><div class="vr"><span>Sauti</span><input type="range" id="vv" min="0" max="100" value="100"></div>';
  var sp=[1,1.25,1.5,2,0.75],si=0;
  el.ontimeupdate=function(){
    if(el.duration)$('vs').value=el.currentTime/el.duration*1000;
    $('vt1').textContent=tm(el.currentTime);
    $('vt2').textContent=tm(el.duration);
  };
  el.onloadedmetadata=el.ontimeupdate;
  el.onplay=function(){$('vp').innerHTML='&#10074;&#10074;';};
  el.onpause=function(){$('vp').innerHTML='&#9654;';};
  $('vs').oninput=function(){if(el.duration)el.currentTime=this.value/1000*el.duration;};
  $('vp').onclick=function(){if(el.paused)el.play();else el.pause();};
  $('vb1').onclick=function(){el.currentTime=Math.max(0,el.currentTime-10);};
  $('vf').onclick=function(){el.currentTime=el.currentTime+10;};
  $('vsp').onclick=function(){si=(si+1)%sp.length;el.playbackRate=sp[si];this.textContent=sp[si]+'x';};
  $('vv').oninput=function(){el.volume=this.value/100;};
  if(isVideo){
    el.onclick=function(){if(el.paused)el.play();else el.pause();};
    $('vfs').onclick=function(){(el.requestFullscreen||el.webkitRequestFullscreen).call(el);};
  }else{
    $('vfs').style.display='none';
  }
  cur=el;
  el.play();
}
function image(u){
  var im=document.createElement('img'),z=1,r=0;
  im.src=u;
  $('vbody').appendChild(im);
  function ap(){
    if(z===1){im.style.cssText='max-width:100%;max-height:100%';}
    else{im.style.cssText='max-width:none;max-height:none;width:'+(z*100)+'%';}
    im.style.transform='rotate('+r+'deg)';
  }
  ap();
  $('vctl').innerHTML='<div class="vr"><button id="iz1">-</button><button id="iz2">+</button><button id="ir">&#10227;</button><button id="i0">1:1</button></div>';
  $('iz1').onclick=function(){z=Math.max(1,z-0.5);ap();};
  $('iz2').onclick=function(){z=Math.min(5,z+0.5);ap();};
  $('ir').onclick=function(){r=(r+90)%360;ap();};
  $('i0').onclick=function(){z=1;r=0;ap();};
  im.ondblclick=function(){z=z===1?2.5:1;ap();};
}
function text(u){
  fetch(u).then(function(r){return r.text();}).then(function(t){
    var p=document.createElement('pre');
    p.textContent=t;
    $('vbody').appendChild(p);
  });
}
function pdf(u){
  var b=$('vbody');
  b.style.cssText='display:block;background:#222';
  b.innerHTML='<div style="padding:20px">Inapakia...</div>';
  function fail(){b.innerHTML='<div style="padding:20px">Imeshindwa kufungua PDF. Hakikisha una intaneti, au tumia kitufe cha kupakua juu.</div>';}
  var s=document.createElement('script');
  s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  s.onerror=fail;
  s.onload=function(){
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    pdfjsLib.getDocument(u).promise.then(function(d){
      b.innerHTML='';
      var n=Math.min(d.numPages,40);
      (function pg(i){
        if(i>n)return;
        d.getPage(i).then(function(p){
          var sc=(b.clientWidth||360)/p.getViewport({scale:1}).width;
          var v=p.getViewport({scale:sc*2});
          var cv=document.createElement('canvas');
          cv.width=v.width;cv.height=v.height;
          cv.style.cssText='width:100%;display:block;margin:0 0 6px;background:#fff';
          b.appendChild(cv);
          p.render({canvasContext:cv.getContext('2d'),viewport:v}).promise.then(function(){pg(i+1);});
        });
      })(1);
    }).catch(fail);
  };
  document.head.appendChild(s);
}
window.openViewer=function(u,f,t){
  t=String(t||'');
  curU=u;curN=f.name;
  $('vn').textContent=f.name;
  $('vbody').innerHTML='';
  $('vctl').innerHTML='';
  var wasOpen=ov.style.display==='flex';ov.style.display='flex';if(!wasOpen)history.pushState({v:1},'');
  if(t.indexOf('video/')>=0){
    var v=document.createElement('video');
    v.style.background='#000';v.poster="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='1' height='1'/%3E%3C/svg%3E";$('vbody').style.background='#000';v.style.opacity='0';v.addEventListener('loadeddata',function(){v.style.opacity='1';});v.preload='auto';v.src=u;v.playsInline=true;
    $('vbody').appendChild(v);
    media(v,true);
  }else if(t.indexOf('audio/')>=0){
    $('vbody').innerHTML='<div style="font-size:96px;opacity:.85">&#9835;</div>';
    var a=document.createElement('audio');
    a.preload='auto';a.src=u;
    $('vbody').appendChild(a);
    media(a,false);
  }else if(t.indexOf('image/')>=0){
    image(u);
  }else if(t.indexOf('pdf')>=0){
    pdf(u);
  }else{
    text(u);
  }
};
})();

(function () {
  var prev = window.openViewer, cur = null, kind = '', isOpen = false, going = false;
  var sc = 1, tx = 0, ty = 0, img = null, aud = null, shuf = false, rep = 0;
  var mode = '', sx = 0, sy = 0, st = 0, d0 = 1, s0 = 1, tx0 = 0, ty0 = 0, lastTap = 0, lx = 0, ly = 0, v0 = 0, volT = null;
  var IC = {
    shuf: 'M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z',
    prev: 'M6 6h2v12H6zm3.5 6l8.5 6V6z',
    next: 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z',
    play: 'M8 5v14l11-7z',
    pause: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z',
    rep: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z'
  };
  function svg(p, s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="currentColor"><path d="' + p + '"/></svg>'; }
  function kindOf(f, t) {
    var m = String((f && f.mime_type) || '') + ' ' + String(t || '');
    if (m.indexOf('image/') >= 0) return 'image';
    if (m.indexOf('audio/') >= 0) return 'audio';
    return '';
  }
  function list() { return (window.__vlist || []).filter(function (x) { return kindOf(x, '') === kind; }); }
  function tm(s) { s = Math.floor(s || 0); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function go(d, how, quiet) {
    var l = list(), i = -1;
    for (var k = 0; k < l.length; k++) { if (cur && l[k].id === cur.id) { i = k; break; } }
    if (i < 0) return false;
    var n;
    if (how === 'rnd' && l.length > 1) { do { n = l[Math.floor(Math.random() * l.length)]; } while (n.id === cur.id); }
    else if (how === 'wrap') n = l[(i + d + l.length) % l.length];
    else n = l[i + d];
    if (!n) {
      if (!quiet && window.Android && window.Android.toast) window.Android.toast(d > 0 ? 'Hii ndiyo ya mwisho' : 'Hii ndiyo ya kwanza');
      return false;
    }
    going = true;
    if (aud) { try { aud.pause(); } catch (e) {} } window.__slide = d > 0 ? 1 : -1; if (typeof openFile === 'function') openFile(n); setTimeout(function () { going = false; }, 700);
    return true;
  }
  function getVol() {
    if (window.Android && window.Android.getVolume) return window.Android.getVolume();
    return aud ? aud.volume : 1;
  }
  function setVol(v) {
    if (window.Android && window.Android.setVolume) window.Android.setVolume(v);
    else if (aud) aud.volume = v;
    var o = document.getElementById('anvol');
    if (!o) {
      o = document.createElement('div'); o.id = 'anvol';
      o.style.cssText = 'position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);background:rgba(0,0,0,.7);color:#fff;padding:12px 20px;border-radius:14px;font-size:18px;z-index:99999;';
      document.body.appendChild(o);
    }
    o.textContent = '\uD83D\uDD0A ' + Math.round(v * 100) + '%';
    o.style.display = 'block';
    clearTimeout(volT);
    volT = setTimeout(function () { o.style.display = 'none'; }, 900);
  }
  function buildAudio(f) {
    var c = document.getElementById('vctl');
    if (!c) return;
    Array.prototype.forEach.call(c.children, function (e) { e.style.display = 'none'; });
    var w = document.createElement('div');
    w.style.cssText = 'padding:0 18px 18px;';
    var nm = document.createElement('div');
    nm.style.cssText = 'font-size:15px;margin:0 6px 14px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;';
    nm.textContent = f.name || '';
    w.appendChild(nm);
    var rg = document.createElement('input');
    rg.type = 'range'; rg.min = 0; rg.max = 1000; rg.value = 0; rg.style.width = '100%';
    w.appendChild(rg);
    var tt = document.createElement('div');
    tt.style.cssText = 'display:flex;justify-content:space-between;font-size:12px;opacity:.8;';
    var t1 = document.createElement('span'), t2 = document.createElement('span');
    t1.textContent = '00:00'; t2.textContent = '00:00';
    tt.appendChild(t1); tt.appendChild(t2); w.appendChild(tt);
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;justify-content:space-around;align-items:center;margin-top:14px;';
    function mk(p, big, fn) {
      var b = document.createElement('button');
      b.innerHTML = svg(p, big ? 34 : 26);
      b.style.cssText = big
        ? 'width:70px;height:70px;border-radius:50%;border:0;background:#e6e1ff;color:#1b1b2f;display:flex;align-items:center;justify-content:center;'
        : 'background:none;border:0;color:inherit;padding:8px;display:flex;align-items:center;justify-content:center;';
      b.onclick = fn; row.appendChild(b); return b;
    }
    var bS = mk(IC.shuf, false, function () { shuf = !shuf; upd(); });
    mk(IC.prev, false, function () {
      if (aud && aud.currentTime > 3) { aud.currentTime = 0; return; }
      go(-1, rep === 1 ? 'wrap' : null);
    });
    var bP = mk(IC.play, true, function () { if (aud) { if (aud.paused) aud.play(); else aud.pause(); } });
    mk(IC.next, false, function () { go(1, shuf ? 'rnd' : (rep === 1 ? 'wrap' : null)); });
    var bR = mk(IC.rep, false, function () { rep = (rep + 1) % 3; upd(); });
    w.appendChild(row); c.appendChild(w);
    function upd() {
      if (!aud) return;
      if (aud.duration) rg.value = aud.currentTime / aud.duration * 1000;
      t1.textContent = tm(aud.currentTime); t2.textContent = tm(aud.duration);
      bP.innerHTML = svg(aud.paused ? IC.play : IC.pause, 34);
      bS.style.opacity = shuf ? '1' : '.45';
      bR.style.opacity = rep ? '1' : '.45';
      bR.style.position = 'relative';
      bR.title = rep === 2 ? '1' : '';
      bR.innerHTML = svg(IC.rep, 26) + (rep === 2 ? '<span style="position:absolute;font-size:10px;font-weight:bold;left:50%;top:50%;transform:translate(-50%,-50%)">1</span>' : '');
    }
    rg.oninput = function () { if (aud && aud.duration) aud.currentTime = rg.value / 1000 * aud.duration; };
    ['timeupdate', 'play', 'pause', 'loadedmetadata'].forEach(function (ev) { aud.addEventListener(ev, upd); });
    aud.addEventListener('ended', function () {
      if (rep === 2) { aud.currentTime = 0; aud.play(); }
      else if (shuf) go(1, 'rnd', true);
      else if (rep === 1) go(1, 'wrap', true);
      else go(1, null, true);
    });
    upd();
  }
  function apply() {
    if (!img) return;
    var r = img.parentNode.getBoundingClientRect();
    var mx = (sc - 1) * r.width / 2, my = (sc - 1) * r.height / 2;
    tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
    img.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + sc + ')';
  }
  function setupImage() {
    img = document.querySelector('#vbody img');
    var c = document.getElementById('vctl');
    if (c) c.style.display = 'none';
    sc = 1; tx = 0; ty = 0;
    if (img) {
      img.ondblclick = null;
      img.style.cssText = 'max-width:100%;max-height:100%;display:block;margin:auto;touch-action:none;transform-origin:center center;';
      apply();
    }
  }
  window.openViewer = function (u, f, t) {
    var r = prev.apply(this, arguments);
    var c = document.getElementById('vctl');
    if (c) c.style.display = '';
    cur = f; kind = kindOf(f, t); isOpen = kind !== ''; img = null; aud = null; mode = '';
    if (kind === 'image') setupImage();
    else if (kind === 'audio') { aud = document.querySelector('#vbody audio'); if (aud) buildAudio(f); }
    return r;
  };
  window.addEventListener('popstate', function () {
    if (going) return;
    isOpen = false; kind = ''; cur = null; img = null; aud = null; mode = '';
    var c = document.getElementById('vctl'); if (c) c.style.display = '';
  });
  function dist(e) { var a = e.touches[0], b = e.touches[1]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); }
  document.addEventListener('touchstart', function (e) {
    if (!isOpen) return;
    var tg = e.target;
    if (tg.tagName === 'INPUT' || (tg.closest && tg.closest('button'))) { mode = ''; return; }
    if (e.touches.length === 2 && kind === 'image') { mode = 'pinch'; d0 = dist(e); s0 = sc; return; }
    if (e.touches.length === 1) {
      var t = e.touches[0];
      sx = t.clientX; sy = t.clientY; st = Date.now(); tx0 = tx; ty0 = ty;
      mode = (kind === 'image' && sc > 1) ? 'pan' : 'swipe';
      if (kind === 'audio') v0 = getVol();
    } else mode = '';
  }, true);
  document.addEventListener('touchmove', function (e) {
    if (!isOpen || !mode) return;
    if (mode === 'pinch' && e.touches.length === 2) {
      sc = Math.max(1, Math.min(6, s0 * dist(e) / d0));
      if (sc === 1) { tx = 0; ty = 0; }
      apply(); e.preventDefault(); return;
    }
    if (e.touches.length !== 1) return;
    var t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (mode === 'pan') { tx = tx0 + dx; ty = ty0 + dy; apply(); e.preventDefault(); return; }
    if (mode === 'swipe' && kind === 'audio' && Math.abs(dy) > 20 && Math.abs(dy) > Math.abs(dx) * 1.5) mode = 'vol';
    if (mode === 'vol') { setVol(Math.max(0, Math.min(1, v0 - dy / 350))); e.preventDefault(); }
  }, { passive: false, capture: true });
  document.addEventListener('touchend', function (e) {
    if (!isOpen) return;
    if (e.touches.length > 0) { mode = ''; return; }
    var m = mode; mode = '';
    if (!m || m === 'pinch' || m === 'vol') return;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy, now = Date.now();
    if (kind === 'image' && Math.abs(dx) < 15 && Math.abs(dy) < 15) {
      if (now - lastTap < 300 && Math.abs(t.clientX - lx) < 40 && Math.abs(t.clientY - ly) < 40) {
        lastTap = 0;
        if (sc > 1) { sc = 1; tx = 0; ty = 0; }
        else {
          var r = img.parentNode.getBoundingClientRect();
          var px = t.clientX - (r.left + r.width / 2), py = t.clientY - (r.top + r.height / 2);
          sc = 2.5; tx = -px * (sc - 1); ty = -py * (sc - 1);
        }
        apply();
      } else { lastTap = now; lx = t.clientX; ly = t.clientY; }
      return;
    }
    if (m === 'swipe' && now - st < 700 && Math.abs(dx) > 80 && Math.abs(dy) < 60) {
      go(dx < 0 ? 1 : -1, (kind === 'audio' && shuf) ? 'rnd' : null);
    }
  }, true);
})();

(function () {
  var prev = window.openViewer;
  var P = {
    share: 'M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z',
    star: 'M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z',
    starOn: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
    del: 'M16 9v10H8V9h8m-1.5-6h-5l-1 1H5v2h14V4h-3.5l-1-1zM18 7H6v12c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7z',
    more: 'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z'
  };
  function svg(p) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="' + p + '"/></svg>'; }
  function toast(m) { try { window.Android.toast(m); } catch (e) { } }
  function closeMenu() { var m = document.getElementById('vbmenu'); if (m) m.remove(); }
  function addBar(u, f) {
    var x = document.getElementById('vx');
    if (!x || !x.parentNode) return;
    var top = x.parentNode;
    Array.prototype.forEach.call(top.querySelectorAll('.vbar'), function (e) { e.remove(); });
    var d = document.getElementById('vd'); if (d) d.style.display = 'none';
    function mk(p, fn) {
      var b = document.createElement('button');
      b.className = 'vbar';
      b.innerHTML = svg(p);
      b.style.cssText = 'background:none;border:0;color:inherit;padding:8px;display:flex;align-items:center;';
      b.onclick = function (e) { e.stopPropagation(); closeMenu(); fn(b); };
      top.appendChild(b); return b;
    }
    mk(P.share, function () {
      fetch(u).then(function (r) { return r.blob(); }).then(function (b) {
        var file = new File([b], f.name || 'file', { type: f.mime_type || b.type });
        return navigator.share({ files: [file] });
      }).catch(function () { toast('Imeshindwa kushiriki'); });
    });
    var on = !!f.starred;
    var sb = mk(on ? P.starOn : P.star, function () {
      api('/home/star/' + f.id, { method: 'POST' }).then(function (r) { return r.json(); }).then(function (r) {
        on = !!r.starred; f.starred = on;
        sb.innerHTML = svg(on ? P.starOn : P.star);
        toast(on ? 'Imewekwa nyota' : 'Nyota imeondolewa');
      }).catch(function () { toast('Imeshindwa'); });
    });
    var __dl=mk(P.del, function () {
      if (!confirm('Futa ' + f.name + '?')) return;
      api('/files/' + f.id, { method: 'DELETE' }).then(function () {
        history.back();
        setTimeout(function () { location.reload(); }, 300);
      }).catch(function () { toast('Imeshindwa kufuta'); });
    });
    __dl.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d=\'M4 7h16\'/><path d=\'M9 7V4.5h6V7\'/><path d=\'M6.5 7l.8 12.2a1.8 1.8 0 0 0 1.8 1.6h5.8a1.8 1.8 0 0 0 1.8-1.6L17.5 7\'/><path d=\'M10 11v6M14 11v6\'/></svg>';
    mk(P.more, function (b) {
      var m = document.createElement('div');
      m.id = 'vbmenu';
      m.style.cssText = 'position:fixed;top:60px;right:12px;background:#1e2622;color:#fff;border-radius:12px;padding:6px 0;z-index:2147483600;box-shadow:0 4px 18px rgba(0,0,0,.6);';
      function it(t, fn) {
        var e = document.createElement('div');
        e.textContent = t; e.style.cssText = 'padding:12px 22px;font-size:15px;';
        e.onclick = function (ev) { ev.stopPropagation(); closeMenu(); fn(); };
        m.appendChild(e);
      }
      it('Pakua', function () { if (typeof dl === 'function') dl(u, f); });
      it('Maelezo', function () {
        var mb = ((f.size_bytes || 0) / 1048576).toFixed(2);
        toast((f.name || '') + ' \u00B7 ' + mb + ' MB \u00B7 ' + (f.mime_type || ''));
      });
      document.body.appendChild(m);
    });
  }
  window.openViewer = function (u, f, t) {
    var r = prev.apply(this, arguments);
    var s = String((f && f.mime_type) || '') + ' ' + String(t || '');
    if (s.indexOf('image/') >= 0 || s.indexOf('audio/') >= 0) setTimeout(function () { addBar(u, f); }, 200);
    return r;
  };
  window.addEventListener('popstate', closeMenu);
  document.addEventListener('click', closeMenu);
})();

(function () {
  var prevOV = window.openViewer;
  function mkPk(f, menu, tk, __tt) {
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
    return __pk;
  }
  function tt(t) { try { window.Android.toast(t); } catch (e) { } }
  function closeM() { var m = document.getElementById('vbmenu'); if (m) m.remove(); }
  var speeds = [0.5, 1, 1.25, 1.5, 2];
  function info(f) {
    var o = document.createElement('div');
    o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:2147483601;display:flex;align-items:center;justify-content:center;';
    var d = document.createElement('div');
    d.style.cssText = 'background:#1e2622;color:#fff;border-radius:14px;padding:18px 22px;max-width:80%;font-size:14px;line-height:1.7;word-break:break-all;';
    var mb = ((f.size_bytes || 0) / 1048576).toFixed(2);
    d.innerHTML = '<b>' + (f.name || '') + '</b><br>Ukubwa: ' + mb + ' MB<br>Aina: ' + (f.mime_type || '') + '<br>Tarehe: ' + (f.created_at || f.updated_at || '-');
    o.appendChild(d);
    o.onclick = function () { o.remove(); };
    document.body.appendChild(o);
  }

  function sendToAndroid(u, f, action) {
    if (!window.Android || typeof window.Android.begin !== 'function') { tt('Inafanya kazi ndani ya app tu'); return; }
    tt('Inaandaa faili...');
    fetch(u).then(function (r) { return r.blob(); }).then(async function (b) {
      window.Android.begin(f.name || 'file', f.mime_type || b.type || 'application/octet-stream');
      var CH = 786432;
      for (var off = 0; off < b.size; off += CH) {
        var part = b.slice(off, off + CH);
        var data = await new Promise(function (ok, bad) {
          var fr = new FileReader();
          fr.onload = function () { ok(String(fr.result).split(',')[1] || ''); };
          fr.onerror = bad;
          fr.readAsDataURL(part);
        });
        window.Android.chunk(data);
      }
      window.Android.end(action);
    }).catch(function () { tt('Imeshindwa'); });
  }
  window.__sendToAndroid = sendToAndroid;
  function openMenu(u, f, kind) {
    closeM();
    var dummy = { style: {} };
    var pk = null;
    try { pk = mkPk(f, dummy, localStorage.getItem('token') || 'x', tt); } catch (e) { }
    var m = document.createElement('div');
    m.id = 'vbmenu';
    m.style.cssText = 'position:fixed;top:60px;right:12px;background:#1e2622;color:#fff;border-radius:12px;padding:6px 0;z-index:2147483600;box-shadow:0 4px 18px rgba(0,0,0,.6);min-width:210px;';
    function it(t, fn, keep) {
      var e = document.createElement('div');
      e.textContent = t; e.style.cssText = 'padding:12px 22px;font-size:15px;';
      e.onclick = function (ev) { ev.stopPropagation(); if (!keep) closeM(); fn(e); };
      m.appendChild(e);
    }
    if (kind === 'image') it('Use as', function () { sendToAndroid(u, f, 'useas'); });
    it('Open with', function () { sendToAndroid(u, f, 'open'); });
    it('Move to', function () { if (pk) pk('move'); });
    it('Copy to', function () { if (pk) pk('copy'); });
    it('Move to safe folder', function () {
      try { sessionStorage.setItem('moveToSafe', JSON.stringify({ ids: [f.id], t: Date.now() })); } catch (e) { }
      location.href = '/safe.html';
    });
    it('File info', function () { info(f); });
    if (kind === 'image') it('Print', function () { sendToAndroid(u, f, 'print'); });
    if (kind === 'audio') {
      it('Set as ringtone', function () { sendToAndroid(u, f, 'ringtone'); });
      var a = document.querySelector('#vbody audio');
      var rate = a ? a.playbackRate : 1;
      it('Playback speed \u2022 ' + rate.toFixed(1) + 'x', function (e) {
        if (!a) return;
        var i = speeds.indexOf(a.playbackRate);
        a.playbackRate = speeds[(i + 1) % speeds.length];
        e.textContent = 'Playback speed \u2022 ' + a.playbackRate.toFixed(1) + 'x';
      }, true);
    }
    document.body.appendChild(m);
  }
  window.openViewer = function (u, f, t) {
    var r = prevOV.apply(this, arguments);
    var s = String((f && f.mime_type) || '') + ' ' + String(t || '');
    var kind = s.indexOf('image/') >= 0 ? 'image' : (s.indexOf('audio/') >= 0 ? 'audio' : '');
    if (kind) setTimeout(function () {
      var bars = document.querySelectorAll('.vbar');
      var last = bars[bars.length - 1];
      if (last) last.onclick = function (e) { e.stopPropagation(); openMenu(u, f, kind); };
    }, 450);
    return r;
  };
})();

;(function(){
 try{
  var vb=document.getElementById('vbody'),vw=document.getElementById('vw');
  if(!vb||!vw||!vb.animate)return;
  vw.style.overflow='hidden';
  new MutationObserver(function(m){
   var added=m.some(function(x){return x.addedNodes.length>0;});
   if(!added||!window.__slide)return;
   var d=window.__slide;window.__slide=0;
   vb.animate([{transform:'translateX('+(d*100)+'%)'},{transform:'translateX(0)'}],{duration:260,easing:'ease-out'});
  }).observe(vb,{childList:true});
 }catch(e){}
})();
