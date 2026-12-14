/* 深链打开一卦。原文来自站内《周易》，白话另标为本站释义。 */
(function () {
  var leaf = document.getElementById("leaf");
  var margin = document.getElementById("margin");
  if (!leaf || !margin || document.getElementById("q") || typeof ZHOUYI === "undefined") return;
  var n = parseInt(new URLSearchParams(location.search).get("n") || "1", 10);
  var gua = ZHOUYI.filter(function (item) { return item.n === n; })[0] || ZHOUYI[0];
  var bai = (typeof BAIHUA !== "undefined" && BAIHUA[gua.n - 1]) || "";
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function pad(num) { return num < 10 ? "0" + num : String(num); }
  var body = '<p class="arc-no">第 ' + pad(gua.n) + ' 卦</p><h1 class="arc-title">' + esc(gua.name) + "</h1>";
  body += '<section class="layer" id="guaci"><p class="tag tag-orig">原文 · 卦辞</p><p>' + esc(gua.guaci) + "</p></section>";
  body += '<section class="layer" id="baihua"><p class="tag">本站释义 · 不是经文</p><p>' + (bai ? esc(bai) : "待补") + "</p></section>";
  body += '<section class="layer" id="tuan"><p class="tag tag-orig">原文 · 彖传</p><p>' + esc(gua.tuan) + "</p></section>";
  body += '<section class="layer" id="xiang"><p class="tag tag-orig">原文 · 象传</p><p>' + esc(gua.xiang) + "</p></section>";
  (gua.yaos || []).forEach(function (yao, idx) {
    body += '<section class="layer" id="yao-' + idx + '"><p class="tag tag-orig">原文 · ' + esc(yao.pos) + "</p><p>" + esc(yao.text) + "</p><p>" + esc(yao.xiao) + "</p></section>";
  });
  if (gua.variants && gua.variants.length) {
    body += '<section class="layer" id="variants"><p class="tag">编辑注释 · 异文</p><p>' + gua.variants.map(esc).join("<br>") + "</p></section>";
  }
  body += '<p><a href="../?q=' + encodeURIComponent(gua.name) + "&n=" + gua.n + '">在检索台打开这一卦</a></p>';
  var variants = gua.variants && gua.variants.length ? gua.variants.map(esc).join("<br>") : "这一卦没有另记异文。";
  margin.innerHTML = "<h2>版本</h2><p>古籍原文。出处：" + esc(ZHOUYI_SOURCE) + '。公有领域，本站整理为简体，标点沿该本。</p><p><a href="https://zh.wikisource.org/wiki/周易">zh.wikisource.org/wiki/周易</a></p><p>第 ' + gua.n + " 卦 · 上卦" + esc(gua.upper) + " · 下卦" + esc(gua.lower) + "</p><h2>编辑注释</h2><p>" + variants + "</p>";
  leaf.innerHTML = body;
  document.title = "周易 · " + gua.name + "_典籍库_庸善文化";
  var hash = location.hash.replace("#", "");
  if (hash) {
    var target = document.getElementById(hash);
    if (target) target.scrollIntoView();
  }
})();
