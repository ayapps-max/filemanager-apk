(function () {
  if (!window.Android || typeof window.Android.begin !== 'function') return;
  var CH = 786432;
  var EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/gif': '.gif', 'image/webp': '.webp', 'audio/mpeg': '.mp3', 'audio/mp4': '.m4a', 'audio/wav': '.wav', 'video/mp4': '.mp4', 'application/pdf': '.pdf', 'text/plain': '.txt', 'application/zip': '.zip' };
  function toast(m) { try { window.Android.toast(m); } catch (e) {} }
  function readPart(part) {
    return new Promise(function (ok, bad) {
      var fr = new FileReader();
      fr.onload = function () { ok(String(fr.result).split(',')[1] || ''); };
      fr.onerror = bad;
      fr.readAsDataURL(part);
    });
  }
  async function send(blob, name, mime, action) {
    if (blob.size > 2097152) toast('Inaandaa faili...');
    window.Android.begin(name || 'file', mime || blob.type || 'application/octet-stream');
    for (var off = 0; off < blob.size; off += CH) {
      window.Android.chunk(await readPart(blob.slice(off, off + CH)));
    }
    window.Android.end(action);
  }
  var realOpen = window.open;
  window.open = function (url) {
    if (url && String(url).indexOf('blob:') === 0) {
      var hint = window.__lastFile;
      fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
        var fresh = hint && Date.now() - hint.t < 20000;
        var nm = fresh ? hint.f.name : 'file' + (EXT[b.type] || '');
        return send(b, nm, fresh && hint.f.mime_type ? hint.f.mime_type : b.type, 'open');
      }).catch(function () { toast('Imeshindwa kufungua faili'); });
      return null;
    }
    return realOpen.apply(window, arguments);
  };
  var realClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    var a = this;
    if (a.hasAttribute('download') && String(a.href).indexOf('blob:') === 0) {
      var nm = a.getAttribute('download') || 'file';
      fetch(a.href).then(function (r) { return r.blob(); }).then(function (b) {
        return send(b, nm, b.type, 'save');
      }).catch(function () { toast('Imeshindwa kuhifadhi faili'); });
      return;
    }
    return realClick.apply(this, arguments);
  };
  Object.defineProperty(navigator, 'canShare', {
    value: function (d) { return !!(d && d.files && d.files.length); },
    configurable: true
  });
  Object.defineProperty(navigator, 'share', {
    value: async function (d) {
      var files = (d && d.files) || [];
      for (var i = 0; i < files.length; i++) {
        await send(files[i], files[i].name, files[i].type, 'stage');
      }
      window.Android.shareNow();
    },
    configurable: true
  });
  window.addEventListener('load', function () {
    var o = window.openFile;
    if (typeof o === 'function') {
      window.openFile = function (f) {
        window.__lastFile = { f: f, t: Date.now() };
        return o.apply(this, arguments);
      };
    }
  });
})();
