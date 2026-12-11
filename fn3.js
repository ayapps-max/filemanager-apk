(function () {
  var st = document.createElement('style');
  st.textContent = '#fab{position:fixed;right:16px;bottom:20px;width:56px;height:56px;border-radius:28px;font-size:26px;background:var(--ac);color:var(--bg);border:0;z-index:10}';
  document.head.appendChild(st);
  var inp = el('input');
  inp.type = 'file';
  inp.multiple = true;
  inp.style.display = 'none';
  document.body.appendChild(inp);
  var fab = el('button', '+');
  fab.id = 'fab';
  fab.onclick = function () { inp.click(); };
  document.body.appendChild(fab);
  inp.onchange = async function () {
    var list = Array.from(inp.files);
    for (var i = 0; i < list.length; i++) {
      fab.textContent = (i + 1) + '/' + list.length;
      var fd = new FormData();
      fd.append('file', list[i]);
      var r = await api('/files/upload', { method: 'POST', body: fd });
      if (!r.ok) {
        alert(S.err + list[i].name + ' (' + r.status + ')');
      }
    }
    fab.textContent = '+';
    inp.value = '';
    loadHome();
  };
})();
