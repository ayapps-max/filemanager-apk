function applyTheme() {
  let t = localStorage.getItem("theme") || "system";
  if (t === "system") {
    t = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.setAttribute("data-theme", t);
}
applyTheme();
