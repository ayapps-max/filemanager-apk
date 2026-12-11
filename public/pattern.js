(function () {
  const css = document.createElement("style");
  css.textContent =
    ".pad{position:relative;display:grid;grid-template-columns:repeat(3,56px);gap:28px;justify-content:center;touch-action:none;margin:16px auto;width:fit-content;padding:16px;user-select:none}" +
    ".pad svg{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}" +
    ".dot{width:56px;height:56px;border-radius:50%;background:#bbb}" +
    ".dot.on{background:#4a90e2}" +
    'html[data-theme="dark"] .dot{background:#555}' +
    'html[data-theme="dark"] .dot.on{background:#4a90e2}';
  document.head.appendChild(css);
})();

function makePatternPad(onDone) {
  const wrap = document.createElement("div");
  wrap.className = "pad";
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  wrap.appendChild(svg);
  const dots = [];
  for (let i = 1; i <= 9; i++) {
    const d = document.createElement("div");
    d.className = "dot";
    d.dataset.n = i;
    wrap.appendChild(d);
    dots.push(d);
  }
  let seq = [];
  let drawing = false;
  function center(d) {
    const r = d.getBoundingClientRect();
    const w = wrap.getBoundingClientRect();
    return [r.left - w.left + r.width / 2, r.top - w.top + r.height / 2];
  }
  function reset() {
    seq = [];
    dots.forEach((d) => d.classList.remove("on"));
    svg.innerHTML = "";
  }
  function add(d) {
    const n = Number(d.dataset.n);
    if (seq.includes(n)) return;
    seq.push(n);
    d.classList.add("on");
    const pts = seq.map((x) => center(dots[x - 1]).join(",")).join(" ");
    svg.innerHTML = '<polyline points="' + pts + '" fill="none" stroke="#4a90e2" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function hit(e) {
    const t = document.elementFromPoint(e.clientX, e.clientY);
    if (t && t.classList.contains("dot")) add(t);
  }
  function end() {
    if (!drawing) return;
    drawing = false;
    const s = seq.join("-");
    const ok = seq.length >= 4;
    setTimeout(reset, 300);
    onDone(ok ? s : null);
  }
  wrap.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    reset();
    drawing = true;
    wrap.setPointerCapture(e.pointerId);
    hit(e);
  });
  wrap.addEventListener("pointermove", (e) => {
    if (drawing) hit(e);
  });
  wrap.addEventListener("pointerup", end);
  wrap.addEventListener("pointercancel", end);
  return wrap;
}
