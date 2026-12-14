/* 周易阅读。原文来自站内文本，白话标为本站整理。 */
(function () {
  var book = document.getElementById("book");
  if (!book || typeof ZHOUYI === "undefined") return;
  var params = new URLSearchParams(location.search);
  var n = parseInt(params.get("n") || "1", 10);
  var mode = params.get("mode") || "dual";
  if (mode !== "yuan" && mode !== "note" && mode !== "dual") mode = "dual";
  var narrow = function () { return window.matchMedia("(max-width: 800px)").matches; };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function juan(num) { return num <= 30 ? "上经" : "下经"; }
  function guaBy(num) {
    return ZHOUYI.filter(function (item) { return item.n === num; })[0] || ZHOUYI[0];
  }
  function course(href) { return "../../../" + href; }
  function withTerms(text) {
    var safe = esc(text);
    if (typeof RlmTerms === "undefined") return safe;
    var names = RlmTerms.map(function (term) { return term.name; }).filter(function (name) { return name.length >= 2; });
    names.sort(function (a, b) { return b.length - a.length; });
    var slots = [];
    names.forEach(function (name) {
      safe = safe.split(name).join("\u0000" + (slots.push(name) - 1) + "\u0000");
    });
    return safe.replace(/\u0000(\d+)\u0000/g, function (_, i) {
      var name = slots[Number(i)];
      return '<button type="button" class="rlm-term" data-term="' + esc(name) + '">' + esc(name) + "</button>";
    });
  }
  function findTerm(name) {
    if (typeof RlmTerms === "undefined") return null;
    for (var i = 0; i < RlmTerms.length; i++) if (RlmTerms[i].name === name) return RlmTerms[i];
    return null;
  }

  function render() {
    var gua = guaBy(n);
    n = gua.n;
    var bai = (typeof BAIHUA !== "undefined" && BAIHUA[gua.n - 1]) || "";
    document.getElementById("title").textContent = "周易 · " + gua.name;
    document.getElementById("vol").textContent = juan(gua.n) + " · 第 " + gua.n + " 卦";
    document.title = "周易 · " + gua.name + "_典籍库_东方秘境";
    var toc = '<p>上经</p>';
    ZHOUYI.forEach(function (item) {
      if (item.n === 31) toc += "<p>下经</p>";
      toc += '<a href="?n=' + item.n + "&mode=" + mode + '"' + (item.n === gua.n ? ' class="is-here"' : "") + ">" + esc(item.name) + "</a>";
    });
    document.getElementById("toc").innerHTML = toc;
    var sheet = document.getElementById("toc-sheet");
    sheet.innerHTML = '<button type="button" class="rlm-x" id="close-toc">关闭目录</button>' + toc;

    var left = '<h2>原文</h2>';
    left += '<section id="guaci"><p class="rlm-src">卦辞</p><p class="rlm-srcline">' + withTerms(gua.guaci) + "</p></section>";
    left += '<section id="tuan"><p class="rlm-src">彖传</p><p class="rlm-srcline">' + withTerms(gua.tuan) + "</p></section>";
    left += '<section id="xiang"><p class="rlm-src">象传</p><p class="rlm-srcline">' + withTerms(gua.xiang) + "</p></section>";
    (gua.yaos || []).forEach(function (yao, idx) {
      left += '<section id="yao-' + idx + '"><p class="rlm-src">' + esc(yao.pos) + '</p><p class="rlm-srcline">' + withTerms(yao.text) + "</p><p class=\"rlm-srcline\">" + withTerms(yao.xiao) + "</p></section>";
    });
    var variants = gua.variants && gua.variants.length ? gua.variants.map(esc).join("<br>") : "这一卦没有另记异文。";
    var termBtns = "";
    if (typeof RlmTerms !== "undefined") {
      termBtns = RlmTerms.map(function (term) {
        return '<button type="button" class="rlm-term" data-term="' + esc(term.name) + '">' + esc(term.name) + "</button>";
      }).join(" ");
    }
    left += '<div class="rlm-notes"><p>出处：维基文库《周易》。公有领域，本站整理为简体，标点沿该本。</p><p>上卦' + esc(gua.upper) + " · 下卦" + esc(gua.lower) + "</p><p>" + variants + '</p><p>下面这些词摘自站内课程，不一定出现在这一卦的原文里。</p><p class="rlm-termline">' + termBtns + "</p></div>";
    var right = '<h2>白话</h2><p class="rlm-src">本站整理 · 不是经文</p><p class="rlm-gloss">' + (bai ? esc(bai) : "待补") + "</p>";
    book.className = "rlm-book is-" + mode;
    book.innerHTML = '<article class="rlm-page rlm-page-left">' + left + '<div class="rlm-turn"><button type="button" id="prev">上一卦</button><button type="button" id="next">下一卦</button></div></article><article class="rlm-page rlm-page-right">' + right + "</article>";
    document.querySelectorAll("#modes button").forEach(function (button) {
      button.classList.toggle("is-on", button.getAttribute("data-mode") === mode);
    });
    var url = new URL(location.href);
    url.searchParams.set("n", String(gua.n));
    url.searchParams.set("mode", mode);
    history.replaceState(null, "", url);
    try { sessionStorage.setItem("rlm-read", JSON.stringify({ n: gua.n, mode: mode })); } catch (e) {}
    bindTurn();
    var hash = location.hash.replace("#", "");
    if (hash) {
      var target = document.getElementById(hash);
      if (target) target.scrollIntoView();
    }
  }

  function step(delta) {
    var gua = guaBy(n);
    var idx = ZHOUYI.indexOf(gua);
    var next = ZHOUYI[(idx + delta + ZHOUYI.length) % ZHOUYI.length];
    n = next.n;
    render();
    window.scrollTo(0, 0);
  }
  function bindTurn() {
    var prev = document.getElementById("prev");
    var next = document.getElementById("next");
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
  }

  document.getElementById("modes").addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest("button") : null;
    if (!button) return;
    mode = button.getAttribute("data-mode");
    render();
  });
  document.getElementById("open-toc").addEventListener("click", function () {
    document.getElementById("toc-sheet").classList.add("is-open");
  });
  document.getElementById("toc-sheet").addEventListener("click", function (event) {
    if (event.target.id === "close-toc") document.getElementById("toc-sheet").classList.remove("is-open");
  });
  document.getElementById("prev-m").addEventListener("click", function () { step(-1); });
  document.getElementById("next-m").addEventListener("click", function () { step(1); });

  function showTerm(name, x, y) {
    var term = findTerm(name);
    if (!term) return;
    var html = "<p><strong>" + esc(term.name) + "</strong></p><p>" + esc(term.gloss) + "</p><p>" + esc(term.source) + '</p><p><a href="' + course(term.href) + '">去对应课程</a></p><button type="button" class="rlm-x" id="close-term">关闭</button>';
    if (narrow()) {
      var sheet = document.getElementById("term-sheet");
      sheet.innerHTML = html;
      sheet.classList.add("is-open");
      document.getElementById("close-term").addEventListener("click", function () { sheet.classList.remove("is-open"); });
      return;
    }
    var card = document.getElementById("term-card");
    card.innerHTML = html;
    card.hidden = false;
    card.style.left = Math.min(x, window.innerWidth - 300) + "px";
    card.style.top = Math.min(y + 8, window.innerHeight - 180) + "px";
    document.getElementById("close-term").addEventListener("click", function () { card.hidden = true; });
  }
  document.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest(".rlm-term") : null;
    if (!button) return;
    var rect = button.getBoundingClientRect();
    showTerm(button.getAttribute("data-term"), rect.left, rect.bottom);
  });
  document.addEventListener("keydown", function (event) {
    if (event.target && (event.target.tagName === "INPUT" || event.target.tagName === "TEXTAREA")) return;
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
    if (event.key === "Escape") {
      document.getElementById("term-card").hidden = true;
      document.getElementById("term-sheet").classList.remove("is-open");
      document.getElementById("toc-sheet").classList.remove("is-open");
    }
  });

  var menu = document.querySelector(".rlm-menu");
  var drawer = document.getElementById("rlm-drawer");
  if (menu && drawer) {
    menu.addEventListener("click", function () {
      var open = drawer.classList.toggle("is-open");
      menu.textContent = open ? "关闭" : "菜单";
      menu.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  try {
    var saved = JSON.parse(sessionStorage.getItem("rlm-read") || "null");
    if (!params.get("n") && saved && saved.n) n = saved.n;
    if (!params.get("mode") && saved && saved.mode) mode = saved.mode;
  } catch (e) {}
  render();
  window.addEventListener("scroll", function () {
    try { sessionStorage.setItem("rlm-read-scroll", String(window.scrollY || 0)); } catch (err) {}
  });
  window.addEventListener("pageshow", function () {
    try {
      var y = parseInt(sessionStorage.getItem("rlm-read-scroll") || "0", 10) || 0;
      if (y) window.scrollTo(0, y);
    } catch (err) {}
  });
})();
