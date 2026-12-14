/* 典籍检索。全文只来自站内《周易》，书目没有原文时写明未收录。 */
(function () {
  var box = document.getElementById("q");
  var out = document.getElementById("hits");
  var suggest = document.getElementById("suggest");
  var preview = document.getElementById("preview");
  if (!box || !out || typeof ZHOUYI === "undefined") return;

  var cat = "全部";
  var hits = [];
  var suggestions = [];
  var cursor = -1;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function mark(text, q) {
    var safe = esc(text);
    if (!q) return safe;
    return safe.replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), function (m) {
      return "<mark>" + m + "</mark>";
    });
  }
  function clip(text, q) {
    var i = q ? text.indexOf(q) : 0;
    if (i < 0) i = 0;
    var start = Math.max(0, i - 12);
    var slice = text.slice(start, start + 48);
    if (start > 0) slice = "…" + slice;
    if (start + 48 < text.length) slice += "…";
    return slice;
  }
  function juan(n) { return n <= 30 ? "上经" : "下经"; }
  function course(href) {
    return (location.pathname.indexOf("/zhouyi/") >= 0 ? "../../../" : "../../") + href;
  }
  function narrow() { return window.matchMedia("(max-width: 800px)").matches; }

  function categories() {
    var bag = {};
    var order = [];
    if (typeof resources === "undefined") return [];
    resources.forEach(function (item) {
      if (!bag[item.categoryName]) {
        bag[item.categoryName] = 0;
        order.push(item.categoryName);
      }
      bag[item.categoryName] += 1;
    });
    return order.map(function (name) { return { name: name, n: bag[name] }; });
  }

  function textHits(q) {
    var list = [];
    ZHOUYI.forEach(function (gua) {
      var fields = [["卦辞", gua.guaci, "guaci"], ["彖传", gua.tuan, "tuan"], ["象传", gua.xiang, "xiang"]];
      (gua.yaos || []).forEach(function (yao, idx) {
        fields.push([yao.pos + "爻辞", yao.text, "yao-" + idx]);
      });
      fields.forEach(function (field) {
        if (!field[1] || (q && (gua.name + field[0] + field[1]).indexOf(q) < 0)) return;
        if (!q) return;
        list.push({
          kind: "text",
          group: "原文",
          title: "周易",
          juan: juan(gua.n),
          chapter: gua.name + " · " + field[0],
          text: field[1],
          source: "维基文库《周易》",
          n: gua.n,
          part: field[2]
        });
      });
    });
    return list;
  }

  function bookHits(q) {
    var list = [];
    if (typeof resources === "undefined") return list;
    resources.forEach(function (item) {
      if (cat !== "全部" && item.categoryName !== cat) return;
      var blob = item.title + item.desc;
      if (q && blob.indexOf(q) < 0) return;
      if (!q && cat === "全部") return;
      list.push({
        kind: "book",
        group: "书名",
        title: item.title,
        juan: "未收录原文",
        chapter: item.categoryName,
        text: item.desc,
        source: "五术典藏 · " + item.categoryName,
        href: item.link || ("../../collection/" + item.category + "/"),
        external: !!item.link
      });
    });
    return list;
  }

  function termHits(q) {
    if (!q || typeof RlmTerms === "undefined") return [];
    return RlmTerms.filter(function (term) { return term.name.indexOf(q) >= 0; }).map(function (term) {
      return {
        kind: "term",
        group: "术语",
        title: term.name,
        juan: "术语",
        chapter: term.source,
        text: term.gloss,
        source: term.source,
        href: course(term.href)
      };
    });
  }

  function juanHits(q) {
    if (q !== "上经" && q !== "下经") return [];
    return ZHOUYI.filter(function (gua) { return juan(gua.n) === q; }).map(function (gua) {
      return {
        kind: "text",
        group: "卷次",
        title: "周易",
        juan: q,
        chapter: gua.name,
        text: gua.guaci,
        source: "维基文库《周易》",
        n: gua.n,
        part: "guaci"
      };
    });
  }

  function chapterHits(q) {
    if (!q) return [];
    return ZHOUYI.filter(function (gua) { return gua.name.indexOf(q) >= 0; }).map(function (gua) {
      return {
        kind: "text",
        group: "章节",
        title: "周易",
        juan: juan(gua.n),
        chapter: gua.name,
        text: gua.guaci,
        source: "维基文库《周易》",
        n: gua.n,
        part: "guaci"
      };
    });
  }

  function gather(q) {
    var groups = {
      "术语": termHits(q),
      "书名": bookHits(q).slice(0, 8),
      "章节": chapterHits(q),
      "卷次": juanHits(q).slice(0, 8),
      "原文": textHits(q)
    };
    var seen = {};
    var flat = [];
    ["术语", "书名", "章节", "卷次", "原文"].forEach(function (name) {
      groups[name].forEach(function (hit) {
        var key = hit.kind + "|" + hit.title + "|" + hit.chapter + "|" + (hit.part || "");
        if (seen[key]) return;
        seen[key] = 1;
        flat.push(hit);
      });
    });
    if (cat !== "全部") flat = flat.filter(function (hit) { return hit.kind !== "text" || false; });
    return { groups: groups, hits: cat === "全部" ? flat : bookHits(q) };
  }

  function paintCats() {
    var root = document.getElementById("cats");
    var html = '<button type="button" data-cat="全部">全部 ' + (typeof resources === "undefined" ? 0 : resources.length) + "</button>";
    categories().forEach(function (item) {
      html += '<button type="button" data-cat="' + esc(item.name) + '">' + esc(item.name) + " " + item.n + "</button>";
    });
    root.innerHTML = html;
    root.querySelectorAll("button").forEach(function (button) {
      button.classList.toggle("is-on", button.getAttribute("data-cat") === cat);
      button.addEventListener("click", function () {
        cat = button.getAttribute("data-cat");
        paint();
      });
    });
  }

  function paintSuggest(groups) {
    var html = "";
    var index = 0;
    suggestions = [];
    ["术语", "书名", "章节", "卷次", "原文"].forEach(function (name) {
      var rows = (groups[name] || []).slice(0, name === "原文" ? 4 : 3);
      if (!rows.length) return;
      html += "<p>" + name + "</p>";
      rows.forEach(function (hit) {
        suggestions.push(hit);
        html += '<button type="button" data-i="' + index + '">' + mark(hit.title + " · " + hit.chapter, box.value.trim()) + "</button>";
        index += 1;
      });
    });
    suggest.innerHTML = html;
    suggest.hidden = !html;
    box.setAttribute("aria-expanded", html ? "true" : "false");
    cursor = -1;
  }

  function paintHits() {
    var q = box.value.trim();
    var count = document.getElementById("count");
    if (!hits.length) {
      count.textContent = q || cat !== "全部" ? "没有找到" : "输入后列出命中。书目没有全文的，只显示为书目。";
      out.innerHTML = q || cat !== "全部" ? "<p>没有找到。范围只有站内《周易》全文，以及五术典藏的书名和简介。</p>" : "";
      return;
    }
    var shown = hits.slice(0, 40);
    count.textContent = hits.length > shown.length ? ("命中 " + hits.length + " 条，这里显示前 " + shown.length + " 条") : ("命中 " + hits.length + " 条");
    out.innerHTML = shown.map(function (hit, i) {
      return '<button type="button" class="rlm-hit" data-i="' + i + '"><em>' + esc(hit.juan) + '</em><span><strong>' + mark(hit.title, q) + '</strong><small>' + esc(hit.chapter) + " · " + esc(hit.source) + '</small><p>' + mark(clip(hit.text, q), q) + "</p></span></button>";
    }).join("");
  }

  function readHref(hit) {
    return "zhouyi/?n=" + hit.n + "&mode=dual#" + (hit.part || "guaci");
  }

  function openPreview(hit) {
    var body = document.getElementById("preview-body");
    var action = hit.kind === "text"
      ? '<p><a href="' + readHref(hit) + '">打开阅读</a></p>'
      : hit.kind === "term"
        ? '<p><a href="' + esc(hit.href) + '">去对应课程</a></p>'
        : '<p>未收录原文。</p>' + (hit.href ? '<p><a href="' + esc(hit.href) + '"' + (hit.external ? ' target="_blank" rel="noopener"' : "") + ">打开书目</a></p>" : "");
    body.innerHTML = "<h2>" + esc(hit.title) + "</h2><p>" + esc(hit.juan) + " · " + esc(hit.chapter) + "</p><p>" + mark(clip(hit.text, box.value.trim()), box.value.trim()) + "</p><p>版本：" + esc(hit.source) + "</p>" + action;
    preview.hidden = false;
    preview.classList.add("is-open");
  }

  function closePreview() {
    preview.classList.remove("is-open");
    if (reduce) preview.hidden = true;
    else window.setTimeout(function () { if (!preview.classList.contains("is-open")) preview.hidden = true; }, 220);
  }

  function paint() {
    var q = box.value.trim();
    var bag = gather(q);
    if (cat !== "全部") {
      bag.groups["原文"] = [];
      bag.groups["章节"] = [];
      bag.groups["卷次"] = [];
    }
    hits = bag.hits;
    paintCats();
    paintSuggest(q ? bag.groups : {});
    paintHits();
    var url = new URL(location.href);
    if (q) url.searchParams.set("q", q); else url.searchParams.delete("q");
    if (cat !== "全部") url.searchParams.set("cat", cat); else url.searchParams.delete("cat");
    history.replaceState(null, "", url);
    try { sessionStorage.setItem("rlm-lib-scroll", String(window.scrollY || 0)); } catch (e) {}
  }

  function move(step) {
    var buttons = suggest.querySelectorAll("button");
    if (!buttons.length) return;
    cursor = (cursor + step + buttons.length) % buttons.length;
    buttons.forEach(function (button, i) { button.classList.toggle("is-on", i === cursor); });
    buttons[cursor].scrollIntoView({ block: "nearest" });
  }

  document.getElementById("find").addEventListener("submit", function (event) { event.preventDefault(); });
  box.addEventListener("input", paint);
  box.addEventListener("keydown", function (event) {
    if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
    else if (event.key === "ArrowUp") { event.preventDefault(); move(-1); }
    else if (event.key === "Enter" && cursor >= 0 && suggestions[cursor]) {
      event.preventDefault();
      openPreview(suggestions[cursor]);
    } else if (event.key === "Escape") {
      suggest.hidden = true;
      closePreview();
    }
  });
  suggest.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest("button") : null;
    if (!button) return;
    openPreview(suggestions[Number(button.getAttribute("data-i"))]);
  });
  out.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest(".rlm-hit") : null;
    if (!button) return;
    openPreview(hits[Number(button.getAttribute("data-i"))]);
  });
  document.getElementById("preview-close").addEventListener("click", closePreview);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closePreview();
  });

  var menu = document.querySelector(".rlm-menu");
  var drawer = document.getElementById("rlm-drawer");
  if (menu && drawer) {
    menu.addEventListener("click", function () {
      var open = drawer.classList.toggle("is-open");
      menu.classList.toggle("is-open", open);
      menu.textContent = open ? "关闭" : "菜单";
      menu.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var params = new URLSearchParams(location.search);
  if (params.get("cat")) cat = params.get("cat");
  if (params.get("q")) box.value = params.get("q");
  paint();
  try {
    var y = parseInt(sessionStorage.getItem("rlm-lib-scroll") || "0", 10) || 0;
    if (y) window.scrollTo(0, y);
  } catch (e) {}
  window.addEventListener("scroll", function () {
    try { sessionStorage.setItem("rlm-lib-scroll", String(window.scrollY || 0)); } catch (err) {}
  });
})();
