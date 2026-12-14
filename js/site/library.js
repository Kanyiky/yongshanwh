/* 典籍库检索。只查站内周易经文和五术典藏书目，命中后在本页打开。 */
(function () {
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
    var start = Math.max(0, i - 16);
    var slice = text.slice(start, start + 64);
    if (start > 0) slice = "…" + slice;
    if (start + 64 < text.length) slice += "…";
    return slice;
  }
  function pad(n, size) {
    var s = String(n);
    while (s.length < size) s = "0" + s;
    return s;
  }
  function narrow() {
    return window.matchMedia("(max-width: 800px)").matches;
  }

  var menu = document.querySelector(".arc-menu");
  var links = document.getElementById("arc-links");
  if (menu && links) {
    menu.addEventListener("click", function () {
      var open = links.hasAttribute("hidden");
      if (open) links.removeAttribute("hidden");
      else links.setAttribute("hidden", "");
      menu.classList.toggle("is-open", open);
      menu.textContent = open ? "关闭" : "菜单";
      menu.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var box = document.getElementById("q");
  var out = document.getElementById("hits");
  if (!box || !out || typeof ZHOUYI === "undefined") return;

  var countEl = document.getElementById("hit-count");
  var cats = document.getElementById("cats");
  var leaf = document.getElementById("leaf");
  var margin = document.getElementById("margin");
  var sheet = document.getElementById("sheet");
  var sheetLeaf = document.getElementById("sheet-leaf");
  var drawer = document.getElementById("drawer");
  var filter = "all";
  var shown = [];

  function counts() {
    var bag = {};
    if (typeof resources === "undefined") return bag;
    resources.forEach(function (item) {
      bag[item.categoryName] = (bag[item.categoryName] || 0) + 1;
    });
    return bag;
  }

  function paintCats() {
    if (!cats) return;
    var bag = counts();
    var names = [];
    if (typeof resources !== "undefined") {
      resources.forEach(function (item) {
        if (names.indexOf(item.categoryName) < 0) names.push(item.categoryName);
      });
    }
    var html = '<button type="button" data-kind="all">全部</button>';
    html += '<button type="button" data-kind="zhouyi">周易 ' + ZHOUYI.length + "</button>";
    names.forEach(function (name) {
      html += '<button type="button" data-kind="' + esc(name) + '">' + esc(name) + " " + bag[name] + "</button>";
    });
    cats.innerHTML = html;
    cats.querySelectorAll("button").forEach(function (button) {
      button.classList.toggle("is-on", button.getAttribute("data-kind") === filter);
      button.addEventListener("click", function () {
        filter = button.getAttribute("data-kind");
        paint();
      });
    });
  }

  function search(query) {
    var hits = [];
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
        if (!query) return;
        if (field[1].indexOf(query) < 0 && gua.name.indexOf(query) < 0) return;
        hits.push({
          type: "zhouyi",
          n: gua.n,
          part: field[2],
          partLabel: field[0],
          title: gua.name,
          text: field[1],
          num: pad(gua.n, 2)
        });
      });
    });
    if (typeof resources !== "undefined") {
      resources.forEach(function (item) {
        var blob = item.title + item.desc;
        if (query && blob.indexOf(query) < 0) return;
        if (!query) return;
        hits.push({
          type: "book",
          id: item.id,
          title: item.title,
          text: item.desc,
          category: item.categoryName,
          slug: item.category,
          link: item.link,
          num: pad(item.id, 3)
        });
      });
    }
    return hits;
  }

  function guaBy(n) {
    return ZHOUYI.filter(function (item) { return item.n === n; })[0] || null;
  }

  function noteZhouyi(gua) {
    var variants = gua.variants && gua.variants.length ? gua.variants.map(esc).join("<br>") : "这一卦没有另记异文。";
    return "<h2>版本</h2><p>古籍原文。出处：" + esc(ZHOUYI_SOURCE) + "。公有领域，本站整理为简体，标点沿该本。</p><p><a href=\"https://zh.wikisource.org/wiki/周易\">zh.wikisource.org/wiki/周易</a></p><p>档案 " + pad(gua.n, 2) + " · 第 " + gua.n + " 卦 · 上卦" + esc(gua.upper) + " · 下卦" + esc(gua.lower) + "</p><h2>编辑注释</h2><p>" + variants + "</p><p>革卦「己日」、损卦初九「已事」没有照抄维基文库用字，说明只写在那两卦的异文里。</p>";
  }

  function leafZhouyi(gua, part, q) {
    var bai = (typeof BAIHUA !== "undefined" && BAIHUA[gua.n - 1]) || "";
    var html = '<p class="arc-no">第 ' + pad(gua.n, 2) + ' 卦</p><h1 class="arc-title">' + mark(gua.name, q) + "</h1>";
    html += '<section class="layer" id="guaci"><p class="tag tag-orig">原文 · 卦辞</p><p>' + mark(gua.guaci, q) + "</p></section>";
    html += '<section class="layer" id="baihua"><p class="tag">本站释义 · 不是经文</p><p>' + (bai ? mark(bai, q) : "待补") + "</p></section>";
    html += '<section class="layer" id="tuan"><p class="tag tag-orig">原文 · 彖传</p><p>' + mark(gua.tuan, q) + "</p></section>";
    html += '<section class="layer" id="xiang"><p class="tag tag-orig">原文 · 象传</p><p>' + mark(gua.xiang, q) + "</p></section>";
    (gua.yaos || []).forEach(function (yao, idx) {
      html += '<section class="layer" id="yao-' + idx + '"><p class="tag tag-orig">原文 · ' + esc(yao.pos) + '</p><p>' + mark(yao.text, q) + "</p><p>" + mark(yao.xiao, q) + "</p></section>";
    });
    if (gua.variants && gua.variants.length) {
      html += '<section class="layer" id="variants"><p class="tag">编辑注释 · 异文</p><p>' + gua.variants.map(function (line) { return mark(line, q); }).join("<br>") + "</p></section>";
    }
    return { html: html, part: part || "guaci" };
  }

  function leafBook(hit, q) {
    var html = '<p class="arc-no">书目 ' + esc(hit.num) + '</p><h1 class="arc-title">' + mark(hit.title, q) + "</h1>";
    html += '<section class="layer"><p class="tag">资源书目 · ' + esc(hit.category) + " · 不是古籍正文</p><p>" + mark(hit.text, q) + "</p>";
    if (hit.link) html += '<p><a href="' + esc(hit.link) + '">打开这条书目的原链接</a></p>';
    html += '<p><a href="../collection/' + esc(hit.slug) + '/">这一类的书目列表</a></p></section>';
    var note = "<h2>版本</h2><p>这是五术典藏里的一条外链，名称和简介没有改写。这里没有卦辞，也不把它当成经文。</p>";
    return { html: html, note: note };
  }

  function showRead(html, note, part) {
    if (narrow()) {
      if (sheetLeaf) sheetLeaf.innerHTML = html;
      if (drawer) {
        drawer.innerHTML = note;
        drawer.classList.remove("is-open");
      }
      if (sheet) sheet.classList.add("is-open");
      var mobileTarget = sheetLeaf && part && part !== "guaci" && sheetLeaf.querySelector("#" + part);
      if (mobileTarget) mobileTarget.scrollIntoView();
      return;
    }
    if (sheet) sheet.classList.remove("is-open");
    if (leaf) leaf.innerHTML = html;
    if (margin) margin.innerHTML = note;
    var target = leaf && part && part !== "guaci" && leaf.querySelector("#" + part);
    if (target) target.scrollIntoView({ block: "start" });
  }

  function openZhouyi(n, part, q) {
    var gua = guaBy(n);
    if (!gua) return;
    var built = leafZhouyi(gua, part, q);
    showRead(built.html, noteZhouyi(gua), built.part);
    document.title = "周易 · " + gua.name + "_典籍库_庸善文化";
  }

  function openBook(hit, q) {
    var built = leafBook(hit, q);
    showRead(built.html, built.note, "");
    document.title = hit.title + "_典籍库_庸善文化";
  }

  function writeUrl(extra) {
    var url = new URL(location.href);
    var q = box.value.trim();
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    ["n", "part", "book"].forEach(function (key) { url.searchParams.delete(key); });
    if (extra) {
      Object.keys(extra).forEach(function (key) {
        if (extra[key]) url.searchParams.set(key, extra[key]);
      });
    }
    history.replaceState(null, "", url);
  }

  function paint() {
    paintCats();
    var q = box.value.trim();
    var hits = search(q).filter(function (hit) {
      if (filter === "all") return true;
      if (filter === "zhouyi") return hit.type === "zhouyi";
      return hit.type === "book" && hit.category === filter;
    });
    shown = hits.slice(0, 40);
    if (!q) {
      shown = [];
      hits = [];
      var total = typeof resources === "undefined" ? 0 : resources.length;
      countEl.textContent = "尚未检索。周易 " + ZHOUYI.length + " 卦，书目 " + total + " 条。输入后才列出命中。";
      out.innerHTML = "<p>输入卦名、经文或书名后才列出命中。点一条，原文或书目在这一页打开。</p>";
      return;
    }
    countEl.textContent = hits.length > shown.length
      ? ("命中 " + hits.length + " 条，这里显示前 " + shown.length + " 条")
      : ("命中 " + hits.length + " 条");
    if (!shown.length) {
      out.innerHTML = "<p>没有命中。检索范围只有站内《周易》经文和五术典藏书目。</p>";
      return;
    }
    out.innerHTML = shown.map(function (hit, index) {
      var label = hit.type === "zhouyi" ? (hit.title + " · " + hit.partLabel) : hit.title;
      var kind = hit.type === "zhouyi" ? "古籍原文 · 维基文库《周易》" : ("资源书目 · " + hit.category);
      return '<button type="button" class="arc-slip" data-i="' + index + '"><em>' + esc(hit.num) + "</em><span><b>" + mark(label, q) + '</b><small>' + esc(kind) + "</small><p>" + mark(clip(hit.text, q), q) + "</p></span></button>";
    }).join("");
  }

  out.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest(".arc-slip") : null;
    if (!button) return;
    var hit = shown[Number(button.getAttribute("data-i"))];
    if (!hit) return;
    var q = box.value.trim();
    if (hit.type === "zhouyi") {
      writeUrl({ n: String(hit.n), part: hit.part });
      openZhouyi(hit.n, hit.part, q);
    } else {
      writeUrl({ book: String(hit.id) });
      openBook(hit, q);
    }
  });

  var back = document.getElementById("sheet-back");
  var notes = document.getElementById("sheet-notes");
  if (back && sheet) back.addEventListener("click", function () { sheet.classList.remove("is-open"); });
  if (notes && drawer) {
    notes.addEventListener("click", function () { drawer.classList.toggle("is-open"); });
  }

  box.addEventListener("input", function () {
    writeUrl(null);
    paint();
  });

  var params = new URLSearchParams(location.search);
  if (params.get("q")) box.value = params.get("q");
  if (params.get("kind")) filter = params.get("kind");
  paint();
  if (params.get("n")) openZhouyi(parseInt(params.get("n"), 10), params.get("part") || "guaci", box.value.trim());
  else if (params.get("book") && typeof resources !== "undefined") {
    var found = null;
    resources.forEach(function (item) {
      if (String(item.id) === params.get("book")) {
        found = {
          type: "book",
          id: item.id,
          title: item.title,
          text: item.desc,
          category: item.categoryName,
          slug: item.category,
          link: item.link,
          num: pad(item.id, 3)
        };
      }
    });
    if (found) openBook(found, box.value.trim());
  }
  if (params.get("notes") === "1" && drawer && narrow()) drawer.classList.add("is-open");
})();
