(function () {
  var C = { img: '#e8588d', vid: '#8b5cf6', aud: '#5b7cfa', doc: '#f0a24a', dl: '#2ec4b6', apk: '#8bc34a', star: '#f5b301', phone: '#7f8ea3', cloud: '#4aa3e8', lock: '#f5b301', folder: '#f2a93b', file: '#8a94a6', zip: '#2ec4b6', zipf: '#8fa0bd' };
  var B = {
    image: `<rect x='3' y='4' width='18' height='16' rx='3'/><circle cx='9' cy='10' r='1.6'/><path d='M3.5 17.5l5-4.5 4 3.5 3-2.5 5 4.5'/>`,
    video: `<rect x='3' y='4.5' width='18' height='15' rx='3.5'/><path d='M10 9.2v5.6l4.8-2.8z'/>`,
    audio: `<path d='M9 18V6l10-2v12'/><circle cx='6.5' cy='18' r='2.5'/><circle cx='16.5' cy='16' r='2.5'/>`,
    doc: `<path d='M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z'/><path d='M14 3v5h5'/>`,
    dl: `<path d='M12 4v11'/><path d='M7.5 11 12 15.5 16.5 11'/><path d='M5 19.5h14'/>`,
    apk: `<text x='12' y='15.4' text-anchor='middle' font-size='9' font-weight='700' font-family='sans-serif' fill='#8bc34a' stroke='none'>APK</text>`,
    star: `<path d='M12 3.5l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17.2 6.6 20.2l1.1-6.1L3.2 9.9l6.1-.8z'/>`,
    phone: `<rect x='7' y='2.5' width='10' height='19' rx='2.5'/><path d='M11 18.5h2'/>`,
    cloud: `<path d='M7.5 18.5h9.8a3.7 3.7 0 0 0 .6-7.35A5.5 5.5 0 0 0 7.3 9.6 4.5 4.5 0 0 0 7.5 18.5z'/>`,
    lock: `<rect x='5' y='10.5' width='14' height='10' rx='2.5'/><path d='M8 10.5V8a4 4 0 0 1 8 0v2.5'/><circle cx='12' cy='15.5' r='1.2'/>`,
    trash: `<path d='M4 7h16'/><path d='M9 7V4.5h6V7'/><path d='M6.5 7l.8 12.2a1.8 1.8 0 0 0 1.8 1.6h5.8a1.8 1.8 0 0 0 1.8-1.6L17.5 7'/><path d='M10 11v6M14 11v6'/>`,
    sliders: `<path d='M4 7h10M18 7h2M4 17h2M10 17h10'/><circle cx='16' cy='7' r='2'/><circle cx='8' cy='17' r='2'/>`,
    logout: `<path d='M9 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H9'/><path d='M15.5 8l4 4-4 4'/><path d='M19.5 12H9.5'/>`,
    search: `<circle cx='11' cy='11' r='6.5'/><path d='M16 16l4.5 4.5'/>`,
    upload: `<path d='M12 15V4'/><path d='M7.5 8.2 12 3.7l4.5 4.5'/><path d='M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4'/>`,
    folder: `<path d='M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2.2 2.5h7.3A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z'/>`,
    file: `<path d='M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z'/><path d='M14 3v5h5'/>`,
    zip: `<path d='M3 7.5A2.5 2.5 0 0 1 5.5 5H9.6l2 2.2h6.9A2.5 2.5 0 0 1 21 9.7v7.8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z'/><g fill='#fff' stroke='none'><rect x='6.6' y='5.5' width='2.8' height='1.3' rx='.3'/><rect x='6.6' y='7.6' width='2.8' height='1.3' rx='.3'/><rect x='6.6' y='9.7' width='2.8' height='1.3' rx='.3'/><rect x='6.6' y='11.8' width='2.8' height='1.3' rx='.3'/><rect x='6.4' y='13.9' width='3.2' height='3' rx='1'/></g>`,
    menu: `<path d='M4 6.5h16M4 12h16M4 17.5h16'/>`,
    grid: `<rect x='4' y='4' width='6.5' height='6.5' rx='1.3'/><rect x='13.5' y='4' width='6.5' height='6.5' rx='1.3'/><rect x='4' y='13.5' width='6.5' height='6.5' rx='1.3'/><rect x='13.5' y='13.5' width='6.5' height='6.5' rx='1.3'/>`,
    dots: `<circle cx='12' cy='5' r='1.7'/><circle cx='12' cy='12' r='1.7'/><circle cx='12' cy='19' r='1.7'/>`,
    back: `<path d='M19 12H5'/><path d='M11 6l-6 6 6 6'/>`,
    x: `<path d='M6 6l12 12M18 6L6 18'/>`,
    check: `<path d='M5 12.5l4.5 4.5L19 7.5'/>`,
    circle: `<circle cx='12' cy='12' r='8'/>`,
    pencil: `<path d='M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z'/><path d='M14.5 6.5l3 3'/>`,
    inbox: `<path d='M12 4v8'/><path d='M8.5 9 12 12.5 15.5 9'/><path d='M4 13h4l1.5 2.5h5L16 13h4v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z'/>`,
    plus: `<path d='M12 5v14M5 12h14'/>`
  };
  var MAP = {
    '🖼': ['image', C.img], '🎬': ['video', C.vid], '🎵': ['audio', C.aud], '📄': ['doc', C.doc],
    '⬇': ['dl', C.dl], '📦': ['apk', C.apk], '⭐': ['star'], '☆': ['star'],
    '📱': ['phone', C.phone], '☁': ['cloud', C.cloud], '🔒': ['lock', C.lock], '🗑': ['trash'],
    '⚙': ['sliders'], '🚪': ['logout'], '🔍': ['search'], '📤': ['upload'], '📁': ['folder', C.folder],
    '📎': ['file', C.file], '🗜': ['zip', C.zipf, 'solid'], '☰': ['menu'], '▦': ['grid'], '⋮': ['dots', null, 'dots'],
    '←': ['back'], '✕': ['x'], '✔': ['check'], '○': ['circle'], '✏': ['pencil'], '📥': ['inbox']
  };
  var LEAF = { '+': ['plus'] };
  function svg(spec) {
    var name = spec[0];
    var color = spec[1] || 'currentColor';
    var mode = spec[2] || '';
    var fill = 'none';
    var stroke = color;
    var sw = name === 'check' ? '2.6' : '1.8';
    if (mode === 'fill') fill = color;
    if (mode === 'dots') { fill = 'currentColor'; stroke = 'none'; }
    if (mode === 'solid') { fill = color; stroke = 'none'; }
    return `<svg class='ic' viewBox='0 0 24 24' fill='${fill}' stroke='${stroke}' stroke-width='${sw}' stroke-linecap='round' stroke-linejoin='round'>${B[name]}</svg>`;
  }
  var st = document.createElement('style');
  st.textContent = `svg.ic{width:1em;height:1em;vertical-align:-0.15em;flex:none}button>svg.ic{width:1.3em;height:1.3em}.icn{display:inline-flex;margin-right:6px}.chk svg.ic,.gchk svg.ic{width:1.1em;height:1.1em}`;
  document.head.appendChild(st);
  function key(s) { return s.split(String.fromCharCode(0xfe0f)).join(''); }
  function prefix(t) {
    var s = t.data;
    var i = s.indexOf(' ');
    if (i < 1 || !t.parentNode) return;
    var m = MAP[key(s.slice(0, i))];
    if (!m) return;
    var sp = document.createElement('span');
    sp.className = 'icn';
    sp.innerHTML = svg(m);
    t.parentNode.insertBefore(sp, t);
    t.data = s.slice(i + 1);
  }
  function conv(n) {
    if (n.nodeType === 3) {
      var p = n.parentNode;
      if (p && p.nodeType === 1 && p.childNodes.length === 1 && !(p instanceof SVGElement)) {
        var k = key(n.data.trim());
        var m = LEAF[k] || MAP[k];
        if (m) { p.innerHTML = svg(m); return; }
      }
      prefix(n);
      return;
    }
    if (n.nodeType !== 1 || n instanceof SVGElement) return;
    var tg = n.tagName;
    if (tg === 'SCRIPT' || tg === 'STYLE' || tg === 'TEXTAREA' || tg === 'INPUT') return;
    if (n.className === 'icn') return;
    Array.prototype.slice.call(n.childNodes).forEach(function (c) { conv(c); });
  }
  var mo = new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) {
      var a = ms[i].addedNodes;
      for (var j = 0; j < a.length; j++) conv(a[j]);
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', function () { conv(document.body); });
})();
