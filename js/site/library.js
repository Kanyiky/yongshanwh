/* 典籍检索。全文只来自站内《周易》。书目没有原文时写明未收录。 */
(function () {
  var box = document.getElementById("q");
  var out = document.getElementById("hits");
  if (!box || !out || typeof ZHOUYI === "undefined") return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function mark(text, q) {
    var safe = esc(text);
    if (!q) return safe;
    var re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
    return safe.replace(re, function (m) { return "<mark>" + m + "</mark>"; });
  }
  function clip(text, q) {
    var i = q ? text.indexOf(q) : 0;
    if (i < 0) i = 0;
    var start = Math.max(0, i - 14);
    var slice = text.slice(start, start + 56);
    if (start > 0) slice = "…" + slice;
    if (start + 56 < text.length) slice += "…";
    return slice;
  }
  function juan(n) { return n <= 30 ? "上经" : "下经"; }
  function shelfOf(item) {
    var t = item.title || "";
    if (t.indexOf("紫微") >= 0) return "ziwei";
    if (/历法|黄历|节气/.test(t)) return "lifa";
    if (item.category === "xiang" || /相术|面相|手相/.test(t)) return "xiang";
    if (item.category === "bu" || /周易|易经|六爻|梅花/.test(t)) return "yixue";
    if (item.category === "ming" || /八字|四柱|子平/.test(t)) return "ziping";
    return "other";
  }
  var SHELVES = [
    ["all", "全部"],
    ["yixue", "易学"],
    ["ziping", "子平命理"],
    ["ziwei", "紫微斗数"],
    ["xiang", "相术"],
    ["lifa", "历法"],
    ["other", "其他传统文献"]
  ];
  var shelf = "all";
  var nine = "all";
  var shown = [];

  function counts() {
    var bag = { yixue: 0, ziping: 0, ziwei: 0, xiang: 0, lifa: 0, other: 0 };
    var cats = {};
    if (typeof resources === "undefined") return { bag: bag, cats: cats, total: 0 };
    resources.forEach(function (item) {
      bag[shelfOf(item)] += 1;
      cats[item.categoryName] = cats[item.categoryName] || { n: 0, key: item.category };
      cats[item.categoryName].n += 1;
    });
    return { bag: bag, cats: cats, total: resources.length };
  }

  function paintShelves() {
    var root = document.getElementById("shelves");
    var stat = counts();
    root.innerHTML = SHELVES.map(function (item) {
      var n = item[0] === "all" ? stat.total : stat.bag[item[0]];
      return '<button type="button" data-shelf="' + item[0] + '">' + item[1] + " " + n + "</button>";
    }).join("");
    root.querySelectorAll("button").forEach(function (button) {
      button.classList.toggle("is-on", button.getAttribute("data-shelf") === shelf);
      button.addEventListener("click", function () {
        shelf = button.getAttribute("data-shelf");
        paint();
      });
    });
  }

  function paintIndex() {
    var root = document.getElementById("index");
    var stat = counts();
    var html = '<button type="button" data-nine="all">九类全部 ' + stat.total + "</button>";
    html += '<button type="button" data-nine="zhouyi">周易全文 ' + ZHOUYI.length + "</button>";
    Object.keys(stat.cats).forEach(function (name) {
      var row = stat.cats[name];
      html += '<button type="button" data-nine="' + esc(name) + '">' + esc(name) + " " + row.n + "</button>";
    });
    root.innerHTML = html;
    root.querySelectorAll("button").forEach(function (button) {
      button.classList.toggle("is-on", button.getAttribute("data-nine") === nine);
      button.addEventListener("click", function () {
        nine = button.getAttribute("data-nine");
        paint();
      });
    });
  }

  function zhouyiHits(query) {
    var hits = [];
    ZHOUYI.forEach(function (gua) {
      var fields = [["卦辞", gua.guaci, "guaci"], ["彖传", gua.tuan, "tuan"], ["象传", gua.xiang, "xiang"]];
      (gua.yaos || []).forEach(function (yao, idx) {
        fields.push([yao.pos + "爻辞", yao.text, "yao-" + idx]);
      });
      fields.forEach(function (field) {
        if (!field[1]) return;
        var blob = gua.name + field[0] + field[1];
        if (query && blob.indexOf(query) < 0) return;
        if (!query && field[2] !== "guaci") return;
        hits.push({
          type: "zhouyi",
          title: "周易",
          juan: juan(gua.n),
          chapter: gua.name + " · " + field[0],
          text: field[1],
          source: "维基文库《周易》",
          href: "zhouyi/?n=" + gua.n + "#" + field[2],
          n: gua.n
        });
      });
    });
    return hits;
  }

  function bookHits(query) {
    var hits = [];
    if (typeof resources === "undefined") return hits;
    resources.forEach(function (item) {
      var group = shelfOf(item);
      if (shelf !== "all" && group !== shelf) return;
      if (nine !== "all" && nine !== "zhouyi" && item.categoryName !== nine) return;
      var blob = item.title + item.desc + item.categoryName;
      if (query && blob.indexOf(query) < 0) return;
      hits.push({
        type: "book",
        title: item.title,
        juan: "未收录原文",
        chapter: "—",
        text: item.desc,
        source: "五术典藏 · " + item.categoryName,
        href: item.link || ("../collection/" + item.category + "/"),
        external: !!item.link,
        group: group
      });
    });
    return hits;
  }

  function allowZhouyi() {
    if (nine !== "all" && nine !== "zhouyi") return false;
    if (shelf !== "all" && shelf !== "yixue") return false;
    return true;
  }

  function preview(hit, q) {
    var node = document.getElementById("preview");
    if (!node) return;
    var action = hit.type === "zhouyi"
      ? '<p><a href="' + hit.href + '">查看原文</a></p>'
      : '<p>未收录原文。</p><p><a href="' + esc(hit.href) + '"' + (hit.external ? ' target="_blank" rel="noopener"' : "") + ">打开书目</a></p>";
    node.innerHTML = "<h2>" + mark(hit.title, q) + "</h2><p>" + esc(hit.juan) + " · " + esc(hit.chapter) + "</p><p>" + mark(clip(hit.text, q), q) + "</p><p>版本：" + esc(hit.source) + "</p>" + action;
  }

  function paint() {
    paintShelves();
    paintIndex();
    var q = box.value.trim();
    var hits = [];
    if (allowZhouyi()) hits = hits.concat(zhouyiHits(q));
    if (nine !== "zhouyi") hits = hits.concat(bookHits(q));
    if (!q && shelf === "all" && nine === "all") hits = [];
    shown = hits.slice(0, 40);
    var count = document.getElementById("hit-count");
    if (!q && shelf === "all" && nine === "all") {
      count.textContent = "尚未检索。周易全文 " + ZHOUYI.length + " 卦。书目 " + (typeof resources === "undefined" ? 0 : resources.length) + " 条，其中没有全文的标为未收录原文。";
      out.innerHTML = "<p>输入书名、术语、原文或章节后再列出命中。没有收录的内容会写「未收录」。</p>";
      return;
    }
    count.textContent = hits.length > shown.length
      ? ("命中 " + hits.length + " 条，这里显示前 " + shown.length + " 条")
      : (hits.length ? ("命中 " + hits.length + " 条") : "未收录");
    if (!shown.length) {
      out.innerHTML = "<p>未收录。检索范围只有站内《周易》全文，以及五术典藏书目的名称和简介。</p>";
      return;
    }
    out.innerHTML = shown.map(function (hit, index) {
      var link = hit.type === "zhouyi"
        ? '<a href="' + hit.href + '">查看原文</a>'
        : '<span>未收录原文</span>';
      return '<article class="ca-slip"><button type="button" data-i="' + index + '"><em>' + esc(hit.juan) + '</em><strong>' + mark(hit.title, q) + '</strong><small>' + esc(hit.chapter) + " · " + esc(hit.source) + '</small><p>' + mark(clip(hit.text, q), q) + "</p></button><p>" + link + "</p></article>";
    }).join("");
  }

  out.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest("button[data-i]") : null;
    if (!button) return;
    var hit = shown[Number(button.getAttribute("data-i"))];
    if (hit) preview(hit, box.value.trim());
  });
  document.getElementById("search-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var url = new URL(location.href);
    if (box.value.trim()) url.searchParams.set("q", box.value.trim());
    else url.searchParams.delete("q");
    history.replaceState(null, "", url);
    paint();
  });
  box.addEventListener("input", function () { paint(); });
  var params = new URLSearchParams(location.search);
  if (params.get("q")) box.value = params.get("q");
  if (params.get("shelf")) shelf = params.get("shelf");
  paint();
})();
