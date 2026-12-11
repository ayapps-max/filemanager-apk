function vis(a) {
  if (localStorage.getItem('showHidden') === '1') return a;
  return a.filter(function (f) { return String(f.name).charAt(0) !== '.'; });
}
