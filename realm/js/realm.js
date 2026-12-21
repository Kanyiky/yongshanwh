/* 首页时序仪：轨迹、刻度、菜单、返回时恢复。不参与排盘。 */
(function () {
  var stage = document.getElementById("stage");
  var traces = document.getElementById("traces");
  var ring = document.getElementById("ring");
  var dial = document.getElementById("dial");
  var veil = document.getElementById("veil");
  var btn = document.querySelector(".rlm-menu");
  var drawer = document.getElementById("rlm-drawer");
  var nodes = Array.prototype.slice.call(document.querySelectorAll(".rlm-node"));
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var narrowQuery = window.matchMedia("(max-width: 800px)");
  var active = "";

  function narrow() { return narrowQuery.matches; }

  function save() {
    try {
      sessionStorage.setItem("rlm-home-scroll", String(window.scrollY || 0));
      sessionStorage.setItem("rlm-home-node", active || "");
    } catch (e) {}
  }

  function restore() {
    var y = 0;
    var node = "";
    try {
      y = parseInt(sessionStorage.getItem("rlm-home-scroll") || "0", 10) || 0;
      node = sessionStorage.getItem("rlm-home-node") || "";
    } catch (e) {}
    if (y) window.scrollTo(0, y);
    if (node && !narrow()) setHot(node, false);
  }

  function setOpen(open) {
    if (!btn || !drawer) return;
    drawer.classList.toggle("is-open", open);
    btn.classList.toggle("is-open", open);
    btn.textContent = open ? "关闭" : "菜单";
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (btn && drawer) {
    btn.addEventListener("click", function () { setOpen(!drawer.classList.contains("is-open")); });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });
  }

  function pointOf(node) {
    var stageBox = stage.getBoundingClientRect();
    var box = node.getBoundingClientRect();
    return {
      x: box.left + Math.min(36, box.width * 0.2) - stageBox.left,
      y: box.top + box.height * 0.45 - stageBox.top
    };
  }

  function dialCenter() {
    var stageBox = stage.getBoundingClientRect();
    var box = dial.getBoundingClientRect();
    return {
      x: box.left + box.width / 2 - stageBox.left,
      y: box.top + box.height / 2 - stageBox.top,
      r: Math.min(box.width, box.height) / 2
    };
  }

  function curve(x1, y1, x2, y2, bend) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy) || 1;
    var mx = (x1 + x2) / 2 + (-dy / len) * bend;
    var my = (y1 + y2) / 2 + (dx / len) * bend;
    return "M " + x1.toFixed(1) + " " + y1.toFixed(1) + " Q " + mx.toFixed(1) + " " + my.toFixed(1) + " " + x2.toFixed(1) + " " + y2.toFixed(1);
  }

  var bends = { library: 90, study: -130, observatory: 70 };

  function layout() {
    if (!stage || !dial || narrow()) return;
    var box = stage.getBoundingClientRect();
    traces.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
    ring.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
    var c = dialCenter();
    var paths = "";
    nodes.forEach(function (node) {
      var id = node.getAttribute("data-node");
      var p = pointOf(node);
      var ang = Math.atan2(p.y - c.y, p.x - c.x);
      var x1 = c.x + Math.cos(ang) * (c.r + 28);
      var y1 = c.y + Math.sin(ang) * (c.r + 28);
      paths += '<path data-node="' + id + '" d="' + curve(x1, y1, p.x, p.y, bends[id] || 60) + '"></path>';
    });
    traces.innerHTML = paths;
    traces.querySelectorAll("path").forEach(function (path) {
      var len = path.getTotalLength();
      path.style.strokeDasharray = String(len);
      path.style.strokeDashoffset = "0";
      path.dataset.len = String(len);
      if (path.getAttribute("data-node") === active) path.classList.add("is-hot");
    });
    var ticks = "";
    var count = 72;
    for (var i = 0; i < count; i++) {
      var a = (i / count) * Math.PI * 2 - Math.PI / 2;
      var inner = c.r + 16;
      var outer = c.r + 24;
      ticks += '<line data-a="' + a.toFixed(4) + '" x1="' + (c.x + Math.cos(a) * inner).toFixed(1) + '" y1="' + (c.y + Math.sin(a) * inner).toFixed(1) + '" x2="' + (c.x + Math.cos(a) * outer).toFixed(1) + '" y2="' + (c.y + Math.sin(a) * outer).toFixed(1) + '"></line>';
    }
    ring.innerHTML = ticks;
    if (active) markTicks(active);
  }

  function markTicks(id) {
    var node = stage.querySelector('[data-node="' + id + '"]');
    if (!node || narrow()) return;
    var c = dialCenter();
    var p = pointOf(node);
    var aim = Math.atan2(p.y - c.y, p.x - c.x);
    ring.querySelectorAll("line").forEach(function (line) {
      var a = parseFloat(line.getAttribute("data-a"));
      var d = Math.atan2(Math.sin(a - aim), Math.cos(a - aim));
      var hot = Math.abs(d) < 0.45;
      var inner = c.r + 16;
      var outer = c.r + (hot ? 36 : 24);
      line.classList.toggle("is-long", hot);
      line.setAttribute("x2", (c.x + Math.cos(a) * outer).toFixed(1));
      line.setAttribute("y2", (c.y + Math.sin(a) * outer).toFixed(1));
      line.setAttribute("x1", (c.x + Math.cos(a) * inner).toFixed(1));
      line.setAttribute("y1", (c.y + Math.sin(a) * inner).toFixed(1));
    });
  }

  function clearTicks() {
    if (!ring || narrow()) return;
    var c = dialCenter();
    ring.querySelectorAll("line").forEach(function (line) {
      var a = parseFloat(line.getAttribute("data-a"));
      var inner = c.r + 16;
      var outer = c.r + 24;
      line.classList.remove("is-long");
      line.setAttribute("x2", (c.x + Math.cos(a) * outer).toFixed(1));
      line.setAttribute("y2", (c.y + Math.sin(a) * outer).toFixed(1));
      line.setAttribute("x1", (c.x + Math.cos(a) * inner).toFixed(1));
      line.setAttribute("y1", (c.y + Math.sin(a) * inner).toFixed(1));
    });
  }

  function draw(path) {
    if (!path) return;
    var len = path.dataset.len || path.getTotalLength();
    if (reduce) {
      path.style.strokeDashoffset = "0";
      return;
    }
    path.style.transition = "none";
    path.style.strokeDashoffset = String(len);
    requestAnimationFrame(function () {
      path.style.transition = "";
      path.style.strokeDashoffset = "0";
    });
  }

  function setHot(id, animate) {
    active = id || "";
    stage.classList.toggle("is-on", !!id);
    nodes.forEach(function (node) {
      node.classList.toggle("is-hot", node.getAttribute("data-node") === id);
    });
    if (!traces) return;
    traces.querySelectorAll("path").forEach(function (path) {
      var on = path.getAttribute("data-node") === id;
      path.classList.toggle("is-hot", on);
      if (on && animate !== false) draw(path);
    });
    if (id) markTicks(id);
    else clearTicks();
  }

  function go(href, id, origin) {
    active = id || active;
    save();
    if (reduce || !veil) {
      location.href = href;
      return;
    }
    var rect = origin.getBoundingClientRect();
    veil.hidden = false;
    veil.style.left = (rect.left + rect.width / 2) + "px";
    veil.style.top = (rect.top + rect.height / 2) + "px";
    veil.classList.remove("is-on");
    requestAnimationFrame(function () { veil.classList.add("is-on"); });
    window.setTimeout(function () { location.href = href; }, 380);
  }

  nodes.forEach(function (node) {
    var id = node.getAttribute("data-node");
    node.addEventListener("pointerenter", function () { if (!narrow()) setHot(id); });
    node.addEventListener("focusin", function () { if (!narrow()) setHot(id); });
    node.addEventListener("click", function (event) {
      var link = event.target.closest ? event.target.closest("a") : null;
      if (link && !link.classList.contains("rlm-go")) return;
      if (link) {
        event.preventDefault();
        go(link.getAttribute("href"), id, link);
        return;
      }
      if (narrow()) {
        var open = node.classList.toggle("is-open");
        nodes.forEach(function (other) { if (other !== node) other.classList.remove("is-open"); });
        active = open ? id : "";
        return;
      }
      var enter = node.querySelector(".rlm-go");
      if (enter) go(enter.getAttribute("href"), id, node);
    });
    node.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      node.click();
    });
  });

  if (stage) {
    stage.addEventListener("pointerleave", function (event) {
      if (narrow()) return;
      if (event.relatedTarget && stage.contains(event.relatedTarget)) return;
      setHot("");
    });
  }

  window.addEventListener("resize", layout);
  if (typeof ResizeObserver !== "undefined" && stage) {
    new ResizeObserver(layout).observe(stage);
  }
  layout();

  document.addEventListener("click", function (event) {
    var link = event.target.closest ? event.target.closest("a[href]") : null;
    if (!link || link.classList.contains("rlm-go")) return;
    save();
  });
  window.addEventListener("pageshow", restore);

  var quote = document.getElementById("rlm-quote");
  var src = document.getElementById("rlm-src");
  if (quote && typeof ZHOUYI !== "undefined" && ZHOUYI[0]) {
    quote.textContent = ZHOUYI[0].guaci;
    if (src) src.textContent = "出处：" + (typeof ZHOUYI_SOURCE !== "undefined" ? ZHOUYI_SOURCE : "维基文库《周易》") + "。上经 · 乾 · 卦辞。";
  }
  var count = document.getElementById("rlm-count");
  if (count && typeof resources !== "undefined") count.textContent = String(resources.length);

  var chapters = document.querySelectorAll(".rlm-chapter");
  if (reduce || !("IntersectionObserver" in window)) {
    chapters.forEach(function (chapter) { chapter.classList.add("is-in"); });
  } else {
    var watch = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) entry.target.classList.add("is-in");
      });
    }, { threshold: 0.22 });
    chapters.forEach(function (chapter) { watch.observe(chapter); });
  }
})();
