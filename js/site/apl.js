/* 全站导航。宽屏侧栏，窄屏底栏。只负责去处，不参与计算。 */
(function () {
  var script = document.currentScript;
  if (!script) return;
  var root = script.getAttribute("src").replace(/js\/site\/apl\.js(?:\?.*)?$/, "");
  var path = location.pathname.replace(/\/index\.html$/, "/");
  function section() {
    if (/\/(library|collection)(\/|$)/.test(path) || /\/realm\/(archive|library)(\/|$)/.test(path)) return "books";
    if (/\/(yili|zhishi)(\/|$)/.test(path)) return "study";
    if (/\/(guanxiang|xuanji|bazi|ziwei|zhouyi|yinyuan|caiyun|zonghe)(\/|$)/.test(path)) return "watch";
    if (/\/(about|disclaimer|privacy)(\/|$)/.test(path)) return "about";
    return "home";
  }
  var current = section();
  function here(key) { return key === current; }
  var homeHref = root || "./";
  var items = [
    { key: "home", label: "首页", href: homeHref },
    { key: "books", label: "典籍", href: root + "realm/archive/" },
    { key: "study", label: "研习", href: root + "yili/" },
    { key: "watch", label: "观象", href: root + "guanxiang/" },
    { key: "about", label: "关于", href: root + "about/" }
  ];
  function link(item) {
    var current = here(item.key) ? ' aria-current="page"' : "";
    return '<a href="' + item.href + '"' + current + ">" + item.label + "</a>";
  }
  var side = document.createElement("aside");
  side.className = "apl-side";
  side.setAttribute("aria-label", "全站");
  side.innerHTML = '<a class="apl-brand" href="' + homeHref + '">庸善文化</a><nav>' + items.map(link).join("") + '</nav><button type="button" class="apl-hide">隐藏目录</button>';
  var tab = document.createElement("nav");
  tab.className = "apl-tab";
  tab.setAttribute("aria-label", "全站");
  tab.innerHTML = items.map(link).join("");
  var show = document.createElement("button");
  show.type = "button";
  show.className = "apl-show";
  show.textContent = "显示目录";
  document.body.appendChild(side);
  document.body.appendChild(tab);
  document.body.appendChild(show);
  var cs = getComputedStyle(document.body);
  var bg = cs.backgroundColor;
  var fg = cs.color;
  if (!bg || bg === "rgba(0, 0, 0, 0)" || bg === "transparent") bg = getComputedStyle(document.documentElement).backgroundColor;
  document.documentElement.style.setProperty("--apl-bg", bg);
  document.documentElement.style.setProperty("--apl-fg", fg);
  document.body.classList.add("apl-ready");
  var wideNote = window.matchMedia("(min-width: 900px)");
  document.querySelectorAll("details.tool-note").forEach(function (panel) {
    panel.open = wideNote.matches;
    panel.addEventListener("toggle", function () { panel.dataset.touched = "1"; });
  });
  wideNote.addEventListener("change", function () {
    document.querySelectorAll("details.tool-note").forEach(function (panel) {
      if (panel.dataset.touched) return;
      panel.open = wideNote.matches;
    });
  });
  try { if (sessionStorage.getItem("apl-side") === "off") document.body.classList.add("apl-side-off"); } catch (e) {}
  function setOff(off) {
    document.body.classList.toggle("apl-side-off", off);
    try { sessionStorage.setItem("apl-side", off ? "off" : "on"); } catch (e) {}
  }
  side.querySelector(".apl-hide").addEventListener("click", function () { setOff(true); });
  show.addEventListener("click", function () { setOff(false); });
})();
