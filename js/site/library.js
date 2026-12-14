/* 典籍检索。只查站内周易经文和五术典藏书目，不编造命中。 */
(function () {
  var box = document.getElementById("q");
  var out = document.getElementById("hits");
  var count = document.getElementById("hit-count");
  if (!box || !out || typeof ZHOUYI === "undefined") return;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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
    var start = Math.max(0, i - 18);
    var slice = text.slice(start, start + 72);
    if (start > 0) slice = "…" + slice;
    if (start + 72 < text.length) slice += "…";
    return slice;
  }

  function search(q) {
    var hits = [];
    var query = q.trim();
    ZHOUYI.forEach(function (gua) {
      var fields = [
        ["卦辞", gua.guaci, "guaci"],
        ["彖传", gua.tuan, "tuan"],
        ["象传", gua.xiang, "xiang"]
      ];
      (gua.yaos || []).forEach(function (yao, idx) {
        fields.push([yao.pos + "爻辞", yao.text, "yao-" + idx]);
      });
      fields.forEach(function (field) {
        if (!field[1]) return;
        if (query && field[1].indexOf(query) < 0 && gua.name.indexOf(query) < 0) return;
        if (!query && field[2] !== "guaci") return;
        hits.push({
          href: "zhouyi/?n=" + gua.n + "#" + field[2],
          title: "周易 · " + gua.name + " · " + field[0],
          kind: "古籍原文 · 维基文库《周易》",
          text: field[1]
        });
      });
    });
    if (typeof resources !== "undefined") {
      resources.forEach(function (item) {
        var blob = item.title + item.desc;
        if (query && blob.indexOf(query) < 0) return;
        hits.push({
          href: "../collection/" + item.category + "/",
          title: item.title,
          kind: "资源书目 · " + item.categoryName,
          text: item.desc
        });
      });
    }
    return hits;
  }

  function paint() {
    var q = box.value.trim();
    var filter = document.getElementById("filter");
    var kind = filter ? filter.value : "all";
    var hits = search(q).filter(function (hit) {
      if (kind === "all") return true;
      if (kind === "zhouyi") return hit.kind.indexOf("古籍原文") === 0;
      return hit.kind.indexOf(kind) >= 0;
    });
    var shown = hits.slice(0, 40);
    count.textContent = hits.length > shown.length
      ? ("命中 " + hits.length + " 条，这里显示前 " + shown.length + " 条")
      : ("命中 " + shown.length + " 条");
    out.innerHTML = shown.map(function (hit) {
      return '<article class="hit"><a href="' + hit.href + '"><b>' + mark(hit.title, q) + '</b></a><p class="kind">' + esc(hit.kind) + '</p><p>' + mark(clip(hit.text, q), q) + '</p></article>';
    }).join("") || '<p>没有命中。检索范围只有站内《周易》经文和五术典藏书目。</p>';
    var side = document.getElementById("scope");
    if (side) side.textContent = q ? ("当前检索：" + q) : "当前检索：周易全文 + 书目名称与简介";
  }

  var params = new URLSearchParams(location.search);
  if (params.get("q")) box.value = params.get("q");
  var filterEl = document.getElementById("filter");
  if (filterEl) filterEl.addEventListener("change", paint);
  var counts = document.getElementById("index-counts");
  if (counts && typeof resources !== "undefined") {
    var bag = {};
    resources.forEach(function (item) { bag[item.categoryName] = (bag[item.categoryName] || 0) + 1; });
    counts.textContent = "周易 64 卦。书目 " + resources.length + "：" + Object.keys(bag).map(function (name) { return name + bag[name]; }).join("，");
  }
  box.addEventListener("input", function () {
    var url = new URL(location.href);
    if (box.value.trim()) url.searchParams.set("q", box.value.trim());
    else url.searchParams.delete("q");
    history.replaceState(null, "", url);
    paint();
  });
  paint();
})();
