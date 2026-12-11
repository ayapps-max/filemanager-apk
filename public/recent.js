(function () {
  var st = document.createElement('style');
  st.textContent =
    '.rstrip{display:flex;align-items:flex-start;gap:10px;overflow-x:auto;padding:2px 2px 12px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}' +
    '.rcard{position:relative;flex:0 0 128px;height:176px;border-radius:22px;overflow:hidden;background:var(--card);scroll-snap-align:start;cursor:pointer}' +
    '.rcard.big{flex:0 0 236px;height:236px}' +
    '.rbg{position:absolute;top:0;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;font-size:44px;background-size:cover;background-position:center}' +
    '.rcard.big .rbg{font-size:64px}' +
    '.rshade{position:absolute;left:0;right:0;bottom:0;padding:28px 10px 10px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.72));color:#fff}' +
    '.rname{font-size:12px;font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}' +
    '.rcard.big .rname{font-size:14px}' +
    '.rsub{font-size:11px;opacity:.85;margin-top:2px}' +
    '.rplay{position:absolute;top:8px;left:8px;background:rgba(0,0,0,.55);color:#fff;border-radius:12px;padding:2px 9px;font-size:12px}';
  document.head.appendChild(st);

  function midCut(s) {
    s = String(s);
    if (s.length <= 26) return s;
    var i = s.lastIndexOf('.');
    var ext = (i > 0 && s.length - i <= 6) ? s.slice(i) : '';
    var base = ext ? s.slice(0, i) : s;
    return base.slice(0, 18) + '\u2026' + base.slice(-4) + ext;
  }
  function isImg(m) {
    m = String(m || '');
    return m.indexOf('image/') === 0 && m.indexOf('heic') < 0 && m.indexOf('heif') < 0;
  }
  function isVid(m) {
    return String(m || '').indexOf('video/') === 0;
  }
  function emo(m) {
    m = String(m || '');
    if (m.indexOf('image/') === 0) return '🖼️';
    if (m.indexOf('video/') === 0) return '🎬';
    if (m.indexOf('audio/') === 0) return '🎵';
    if (m.indexOf('zip') >= 0 || m.indexOf('compressed') >= 0) return '🗜️';
    if (m.indexOf('pdf') >= 0 || m.indexOf('text/') === 0) return '📄';
    return '📎';
  }
  function fmt(b) {
    b = b || 0;
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
    if (b < 1073741824) return (b / 1048576).toFixed(1) + ' MB';
    return (b / 1073741824).toFixed(2) + ' GB';
  }
  function cacheGet(id) {
    try { return localStorage.getItem('thumb:' + id); } catch (e) { return null; }
  }
  function cacheSet(id, url) {
    try { localStorage.setItem('thumb:' + id, url); } catch (e) {}
  }
  function prune(list) {
    try {
      var keep = {};
      list.forEach(function (f) { keep['thumb:' + f.id] = 1; });
      var del = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('thumb:') === 0 && !keep[k]) del.push(k);
      }
      del.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  }
  function drawThumb(src, w, h) {
    var max = 360;
    var sc = Math.min(1, max / Math.max(w, h));
    var cw = Math.max(1, Math.round(w * sc));
    var ch = Math.max(1, Math.round(h * sc));
    var c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    c.getContext('2d').drawImage(src, 0, 0, cw, ch);
    return c.toDataURL('image/jpeg', 0.72);
  }
  async function imageThumb(f) {
    var r = await api('/files/' + f.id + '/download');
    if (!r.ok) return null;
    var blob = await r.blob();
    var bmp = await createImageBitmap(blob);
    var url = drawThumb(bmp, bmp.width, bmp.height);
    if (bmp.close) bmp.close();
    return url;
  }
  function frameFrom(blob, mime) {
    return new Promise(function (resolve) {
      var u = URL.createObjectURL(new Blob([blob], { type: mime || 'video/mp4' }));
      var v = document.createElement('video');
      v.muted = true;
      v.preload = 'auto';
      v.playsInline = true;
      var finished = false;
      var finish = function (val) {
        if (finished) return;
        finished = true;
        URL.revokeObjectURL(u);
        resolve(val);
      };
      var t = setTimeout(function () { finish(null); }, 8000);
      v.onloadeddata = function () {
        try { v.currentTime = Math.min(1, (v.duration || 2) / 4); } catch (e) { clearTimeout(t); finish(null); }
      };
      v.onseeked = function () {
        clearTimeout(t);
        try { finish(drawThumb(v, v.videoWidth, v.videoHeight)); } catch (e) { finish(null); }
      };
      v.onerror = function () { clearTimeout(t); finish(null); };
      v.src = u;
    });
  }
  async function videoThumb(f) {
    var r = await api('/files/' + f.id + '/download', { headers: { Range: 'bytes=0-4999999' } });
    if (r.ok || r.status === 206) {
      var big = r.status === 200 && (f.size_bytes || 0) > 30000000;
      if (!big) {
        var url = await frameFrom(await r.blob(), f.mime_type);
        if (url) return url;
      }
    }
    if ((f.size_bytes || 0) <= 25000000) {
      var r2 = await api('/files/' + f.id + '/download');
      if (r2.ok) return frameFrom(await r2.blob(), f.mime_type);
    }
    return null;
  }
  function makeCard(f, big) {
    var c = document.createElement('div');
    c.className = 'rcard' + (big ? ' big' : '');
    var bg = document.createElement('div');
    bg.className = 'rbg';
    bg.textContent = emo(f.mime_type);
    c.appendChild(bg);
    if (isVid(f.mime_type)) {
      var p = document.createElement('div');
      p.className = 'rplay';
      p.textContent = '▶';
      c.appendChild(p);
    }
    var sh = document.createElement('div');
    sh.className = 'rshade';
    var n = document.createElement('div');
    n.className = 'rname';
    n.textContent = midCut(f.name); n.title = f.name;
    var s = document.createElement('div');
    s.className = 'rsub';
    s.textContent = fmt(f.size_bytes);
    sh.appendChild(n);
    sh.appendChild(s);
    c.appendChild(sh);
    c.onclick = function () {
      if (typeof openFile === 'function') openFile(f);
    };
    return c;
  }
  function setThumb(card, url) {
    var bg = card.querySelector('.rbg');
    bg.textContent = '';
    bg.style.backgroundImage = 'url("' + url + '")';
  }
  function runQueue(items) {
    var i = 0;
    async function worker() {
      while (i < items.length) {
        var it = items[i++];
        try {
          var url = isImg(it.f.mime_type) ? await imageThumb(it.f) : await videoThumb(it.f);
          if (url) {
            cacheSet(it.f.id, url);
            setThumb(it.c, url);
          }
        } catch (e) {}
      }
    }
    worker();
    worker();
  }
  async function enhance(rc) {
    if (rc.dataset.enh) return;
    rc.dataset.enh = '1';
    var r = await api('/home/summary');
    if (!r.ok) return;
    var d = await r.json();
    var list = (d.recent || []).slice(0, 10);
    if (!list.length) return;
    rc.innerHTML = '';
    rc.classList.add('rstrip');
    var work = [];
    list.forEach(function (f, i) {
      var c = makeCard(f, i === 0);
      rc.appendChild(c);
      if (isImg(f.mime_type) || isVid(f.mime_type)) {
        var cached = cacheGet(f.id);
        if (cached) setThumb(c, cached);
        else work.push({ f: f, c: c });
      }
    });
    prune(list);
    runQueue(work);
  }
  function scan() {
    var rc = document.querySelector('#view .recent');
    if (rc) enhance(rc);
  }
  var view = document.getElementById('view');
  if (view) {
    new MutationObserver(scan).observe(view, { childList: true, subtree: true });
    scan();
  }
})();
