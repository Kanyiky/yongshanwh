/* 打开一卦。原文来自 zhouyi-text.js，白话另标为本站释义。 */
(function () {
  var root = document.getElementById("gua");
  var toc = document.getElementById("toc");
  if (!root || typeof ZHOUYI === "undefined") return;
  var n = parseInt(new URLSearchParams(location.search).get("n") || "1", 10);
  var gua = ZHOUYI.filter(function (item) { return item.n === n; })[0] || ZHOUYI[0];
  var bai = (typeof BAIHUA !== "undefined" && BAIHUA[gua.n - 1]) || "";
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  var tocHtml = '<a href="#guaci">卦辞</a><a href="#tuan">彖传</a><a href="#xiang">象传</a>';
  var body = '<p class="src">古籍原文 · ' + esc(ZHOUYI_SOURCE) + ' · 第 ' + gua.n + ' 卦 · <a href="https://zh.wikisource.org/wiki/周易">维基文库</a></p>';
  body += '<h1>' + esc(gua.name) + '</h1>';
  body += '<article id="guaci"><p class="tag-orig">原文 · 卦辞</p><p>' + esc(gua.guaci) + '</p></article>';
  if (bai) body += '<article id="baihua"><p class="tag-note">本站整理 / 释义 · 不是经文</p><p>' + esc(bai) + '</p></article>';
  body += '<article id="tuan"><p class="tag-orig">原文 · 彖传</p><p>' + esc(gua.tuan) + '</p></article>';
  body += '<article id="xiang"><p class="tag-orig">原文 · 象传</p><p>' + esc(gua.xiang) + '</p></article>';
  (gua.yaos || []).forEach(function (yao, idx) {
    tocHtml += '<a href="#yao-' + idx + '">' + esc(yao.pos) + '</a>';
    body += '<article id="yao-' + idx + '"><p class="tag-orig">原文 · ' + esc(yao.pos) + '</p><p>' + esc(yao.text) + '</p><p>' + esc(yao.xiao) + '</p></article>';
  });
  if (gua.variants && gua.variants.length) {
    body += '<article id="variants"><p class="tag-note">本站整理 / 异文说明</p><p>' + gua.variants.map(esc).join("<br>") + '</p></article>';
    tocHtml += '<a href="#variants">异文</a>';
  }
  body += '<p><a href="../?q=' + encodeURIComponent(gua.name) + '">回到检索</a> · <a href="../../yili/gua/">研习院 · 六十四卦</a> · <a href="../../zhouyi/">观象台 · 起卦</a></p>';
  toc.innerHTML = tocHtml;
  root.innerHTML = body;
  document.title = "周易 · " + gua.name + "_典籍库_庸善文化";
})();
