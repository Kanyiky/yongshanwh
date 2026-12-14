/* 打开一卦。原文来自站内《周易》，白话另标为本站释义。 */
(function () {
  var read = document.getElementById("read");
  var toc = document.getElementById("toc");
  var margin = document.getElementById("margin");
  if (!read || typeof ZHOUYI === "undefined") return;
  var n = parseInt(new URLSearchParams(location.search).get("n") || "1", 10);
  var gua = ZHOUYI.filter(function (item) { return item.n === n; })[0] || ZHOUYI[0];
  var bai = (typeof BAIHUA !== "undefined" && BAIHUA[gua.n - 1]) || "";
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  var juan = gua.n <= 30 ? "上经" : "下经";
  var tocHtml = '<p class="ca-en">ZHOU YI</p><p>' + esc(gua.name) + " · " + juan + "</p>";
  tocHtml += '<a href="#guaci">卦辞</a><a href="#baihua">释义</a><a href="#tuan">彖传</a><a href="#xiang">象传</a>';
  var body = '<p class="ca-en">' + juan + " · 第 " + gua.n + " 卦</p><h1>" + esc(gua.name) + "</h1>";
  body += '<section id="guaci"><p class="tag-orig">原文 · 卦辞</p><p class="src">' + esc(gua.guaci) + "</p></section>";
  body += '<section id="baihua"><p class="tag-note">现代释义 · 不是经文</p><p class="gloss">' + (bai ? esc(bai) : "待补") + "</p></section>";
  body += '<section id="tuan"><p class="tag-orig">原文 · 彖传</p><p class="src">' + esc(gua.tuan) + "</p></section>";
  body += '<section id="xiang"><p class="tag-orig">原文 · 象传</p><p class="src">' + esc(gua.xiang) + "</p></section>";
  (gua.yaos || []).forEach(function (yao, idx) {
    tocHtml += '<a href="#yao-' + idx + '">' + esc(yao.pos) + "</a>";
    body += '<section id="yao-' + idx + '"><p class="tag-orig">原文 · ' + esc(yao.pos) + '</p><p class="src">' + esc(yao.text) + "</p><p class=\"src\">" + esc(yao.xiao) + "</p></section>";
  });
  var variants = gua.variants && gua.variants.length ? gua.variants.map(esc).join("<br>") : "这一卦没有另记异文。";
  if (gua.variants && gua.variants.length) tocHtml += '<a href="#variants">异文</a>';
  var note = "<h2>版本来源</h2><p>古籍原文。出处：" + esc(ZHOUYI_SOURCE) + "。公有领域，本站整理为简体，标点沿该本。</p><p><a href=\"https://zh.wikisource.org/wiki/周易\">维基文库《周易》</a></p><p>" + juan + " · 上卦" + esc(gua.upper) + " · 下卦" + esc(gua.lower) + "</p><h2>术语注释</h2><p>" + variants + "</p><h2>相关</h2><p><a href=\"../../yili/gua/\">研习院 · 六十四卦</a></p><p><a href=\"../../zhouyi/\">观象台 · 起卦</a></p><p><a href=\"../?q=" + encodeURIComponent(gua.name) + "\">回到检索</a></p>";
  if (toc) toc.innerHTML = tocHtml;
  read.innerHTML = body;
  if (margin) margin.innerHTML = note;
  var mobile = document.getElementById("mobile-note");
  if (mobile) mobile.innerHTML = note;
  document.title = "周易 · " + gua.name + "_典籍库_庸善文化";
  var hash = location.hash.replace("#", "");
  if (hash) {
    var target = document.getElementById(hash);
    if (target) target.scrollIntoView();
  }
})();
