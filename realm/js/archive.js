/* 典籍库独立入口。原文只来自站内《周易》文本，白话只来自站内卦辞释义。 */
(function () {
  var ORDER = ["山", "医", "命", "相", "卜", "奇异杂集", "创业副业", "技能教程", "学习资料"];
  var CONCEPTS = ["八卦", "六十四卦", "错卦", "综卦", "互卦"];
  var phoneQ = window.matchMedia("(max-width: 768px)");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params = new URLSearchParams(location.search);
  var q = params.get("q") || "";
  var scope = params.get("scope") || "zhouyi";
  if (scope !== "zhouyi" && ORDER.indexOf(scope) < 0) scope = "zhouyi";
  var suggestClosed = !!q.trim();
  var cursor = -1;
  var noteOn = params.get("note") === "1";
  var hits = [];
  var flatSuggest = [];
  var syncing = false;
  var reading = {
    type: "gua",
    n: parseInt(params.get("n") || "1", 10) || 1,
    part: params.get("part") || "guaci"
  };

  var rail = document.getElementById("arc-rail");
  var strip = document.getElementById("arc-strip");
  var index = document.getElementById("arc-index");
  var blocks = document.getElementById("arc-blocks");
  var count = document.getElementById("arc-count");
  var countM = document.getElementById("arc-count-m");
  var box = document.getElementById("arc-q");
  var boxM = document.getElementById("arc-qm");
  var suggest = document.getElementById("arc-suggest");
  var suggestM = document.getElementById("arc-suggest-m");
  var text = document.getElementById("arc-text");
  var gloss = document.getElementById("arc-gloss");
  var pane = document.getElementById("arc-pane");
  var immerse = document.getElementById("arc-immerse");
  var immerseBody = document.getElementById("arc-immerse-body");
  var noteBody = document.getElementById("arc-note-body");
  var chapMenu = document.getElementById("arc-chapmenu");
  var chapBody = document.getElementById("arc-chap-body");
  var pop = document.getElementById("arc-pop");
  var veil = document.getElementById("arc-veil");
  var drawerChap = document.getElementById("arc-drawer-chap");
  var drawerNote = document.getElementById("arc-drawer-note");

  function phone() { return phoneQ.matches; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function juanOf(n) { return n <= 30 ? "上经" : "下经"; }
  function guaBy(n) {
    if (typeof ZHOUYI === "undefined") return null;
    for (var i = 0; i < ZHOUYI.length; i++) if (ZHOUYI[i].n === n) return ZHOUYI[i];
    return ZHOUYI[0] || null;
  }
  function partsOf(gua) {
    var list = [
      { key: "guaci", label: "卦辞", text: gua.guaci || "" },
      { key: "tuan", label: "彖", text: gua.tuan || "" },
      { key: "xiang", label: "象", text: gua.xiang || "" }
    ];
    (gua.yaos || []).forEach(function (yao, idx) {
      list.push({ key: "yao-" + idx, label: yao.pos || ("爻" + (idx + 1)), text: yao.text || "", extra: yao.xiao || "" });
    });
    return list;
  }
  function bookBy(id) {
    if (typeof resources === "undefined") return null;
    for (var i = 0; i < resources.length; i++) if (resources[i].id === id) return resources[i];
    return null;
  }
  function counts() {
    var map = {};
    ORDER.forEach(function (name) { map[name] = 0; });
    if (typeof resources === "undefined") return map;
    resources.forEach(function (item) {
      map[item.categoryName] = (map[item.categoryName] || 0) + 1;
    });
    return map;
  }
  function cuo(lines) { return lines.map(function (bit) { return bit ? 0 : 1; }); }
  function zong(lines) { return lines.slice().reverse(); }
  function hu(lines) { return [lines[1], lines[2], lines[3], lines[2], lines[3], lines[4]]; }
  function byLines(lines) {
    var key = lines.join("");
    if (typeof ZHOUYI === "undefined") return null;
    for (var i = 0; i < ZHOUYI.length; i++) {
      if ((ZHOUYI[i].lines || []).join("") === key) return ZHOUYI[i];
    }
    return null;
  }
  function conceptNames(gua) {
    var names = [];
    if (gua && gua.upper && gua.lower) names.push("八卦", "六十四卦");
    if (gua && gua.lines && gua.lines.length === 6) names.push("错卦", "综卦", "互卦");
    return names;
  }
  function defOf(name) {
    if (name === "八卦") return "八卦由三爻组成。";
    if (name === "六十四卦") return "六十四卦由上下卦组成。";
    if (name === "错卦" || name === "综卦" || name === "互卦") return name + "按本站固定规则计算。";
    return "";
  }
  function relationOf(name, gua) {
    if (!gua) return "";
    if ((name === "八卦" || name === "六十四卦") && gua.upper && gua.lower) {
      return "本卦由上卦" + gua.upper + "、下卦" + gua.lower + "组成。";
    }
    if (!gua.lines || gua.lines.length !== 6) return "";
    var lines = name === "错卦" ? cuo(gua.lines) : name === "综卦" ? zong(gua.lines) : name === "互卦" ? hu(gua.lines) : null;
    if (!lines) return "";
    var other = byLines(lines);
    if (!other) return "";
    return "本卦的" + name + "是" + other.name + "。";
  }
  function passageOf(name, gua) {
    if (!gua || !name) return "";
    var blob = [gua.guaci, gua.tuan, gua.xiang].concat((gua.yaos || []).map(function (yao) {
      return (yao.text || "") + (yao.xiao || "");
    })).join("");
    if (blob.indexOf(name) < 0) return "";
    var source = typeof ZHOUYI_SOURCE !== "undefined" ? ZHOUYI_SOURCE : "维基文库《周易》";
    return "这一卦的原文里有「" + name + "」。出处：" + source + "。";
  }
  function appendTerms(parent, text) {
    var names = CONCEPTS.filter(function (name) { return text.indexOf(name) >= 0; });
    names.sort(function (a, b) { return b.length - a.length; });
    if (!names.length) {
      parent.appendChild(document.createTextNode(text));
      return;
    }
    var rest = text;
    while (rest) {
      var at = -1;
      var found = "";
      names.forEach(function (name) {
        var i = rest.indexOf(name);
        if (i >= 0 && (at < 0 || i < at)) { at = i; found = name; }
      });
      if (at < 0) {
        parent.appendChild(document.createTextNode(rest));
        break;
      }
      if (at > 0) parent.appendChild(document.createTextNode(rest.slice(0, at)));
      var button = document.createElement("button");
      button.type = "button";
      button.className = "arc-term";
      button.setAttribute("data-term", found);
      button.textContent = found;
      parent.appendChild(button);
      rest = rest.slice(at + found.length);
    }
  }
  function clip(text, query) {
    var raw = text || "";
    if (!query) return raw.slice(0, 36);
    var at = raw.indexOf(query);
    if (at < 0) return raw.slice(0, 36);
    var start = Math.max(0, at - 6);
    return (start ? "…" : "") + raw.slice(start, at + query.length + 18);
  }
  function marked(text, query) {
    var raw = text || "";
    if (!query || raw.indexOf(query) < 0) return esc(raw);
    var at = raw.indexOf(query);
    return esc(raw.slice(0, at)) + '<span class="arc-mark">' + esc(query) + "</span>" + esc(raw.slice(at + query.length));
  }
  function textHit(gua, part) {
    return {
      type: "gua",
      n: gua.n,
      part: part.key,
      juan: juanOf(gua.n),
      snippet: gua.name + " · " + part.label + "  " + clip(part.text, q.trim())
    };
  }
  function bookHit(book) {
    return {
      type: "book",
      id: book.id,
      title: book.title,
      desc: book.desc,
      categoryName: book.categoryName,
      link: book.link,
      juan: book.categoryName,
      snippet: book.title
    };
  }
  function same(a, b) {
    if (!a || !b || a.type !== b.type) return false;
    if (a.type === "book") return a.id === b.id;
    return a.n === b.n && a.part === b.part;
  }
  function gather() {
    var query = q.trim();
    var list = [];
    var seen = {};
    var booksOnly = scope !== "zhouyi";
    if (!booksOnly && typeof ZHOUYI !== "undefined") {
      ZHOUYI.forEach(function (gua) {
        if (!query) {
          list.push(textHit(gua, { key: "guaci", label: "卦辞", text: gua.guaci || "" }));
          return;
        }
        partsOf(gua).forEach(function (part) {
          var blob = part.text + (part.extra || "");
          var key = gua.n + "|" + part.key;
          if (seen[key]) return;
          if (blob.indexOf(query) >= 0 || (part.key === "guaci" && gua.name.indexOf(query) >= 0)) {
            seen[key] = true;
            list.push(textHit(gua, part));
          }
        });
      });
    }
    if ((booksOnly || query) && typeof resources !== "undefined") {
      resources.forEach(function (book) {
        if (booksOnly && book.categoryName !== scope) return;
        if (query && (book.title + book.desc).indexOf(query) < 0) return;
        if (!query && !booksOnly) return;
        list.push(bookHit(book));
      });
    }
    return list;
  }
  function suggestGroups() {
    var query = q.trim();
    var names = [];
    var texts = [];
    var books = [];
    flatSuggest = [];
    if (!query) return [];
    if (scope === "zhouyi" && typeof ZHOUYI !== "undefined") {
      ZHOUYI.forEach(function (gua) {
        if (names.length < 3 && gua.name.indexOf(query) >= 0) names.push(textHit(gua, { key: "guaci", label: "卦辞", text: gua.guaci || "" }));
        if (texts.length >= 4) return;
        partsOf(gua).forEach(function (part) {
          if (texts.length >= 4) return;
          if ((part.text + (part.extra || "")).indexOf(query) >= 0) texts.push(textHit(gua, part));
        });
      });
    }
    if (typeof resources !== "undefined") {
      resources.forEach(function (book) {
        if (books.length >= 3) return;
        if (scope !== "zhouyi" && book.categoryName !== scope) return;
        if ((book.title + book.desc).indexOf(query) < 0) return;
        books.push(bookHit(book));
      });
    }
    var groups = [];
    if (names.length) groups.push({ label: "卦名", items: names });
    if (texts.length) groups.push({ label: "原文", items: texts });
    if (books.length) groups.push({ label: "书目", items: books });
    return groups;
  }

  function scopeButton(name, label, num) {
    var button = document.createElement("button");
    button.type = "button";
    button.setAttribute("data-scope", name);
    button.innerHTML = esc(label) + "<span>" + num + "</span>";
    if (scope === name) button.classList.add("is-on");
    button.addEventListener("click", function () {
      scope = name;
      renderScopes();
      renderResults();
      renderSuggest();
      writeUrl();
      if (rail) rail.hidden = true;
    });
    return button;
  }
  function renderScopes() {
    var map = counts();
    rail.innerHTML = "";
    strip.innerHTML = "";
    var home = document.createElement("a");
    home.className = "arc-backlink";
    home.href = "../";
    home.textContent = "返回秘境";
    rail.appendChild(home);
    var kicker = document.createElement("p");
    kicker.textContent = "部类";
    rail.appendChild(kicker);
    var total = typeof ZHOUYI !== "undefined" ? ZHOUYI.length : 0;
    [[ "zhouyi", "周易原文", total ]].concat(ORDER.map(function (name) { return [name, name, map[name] || 0]; })).forEach(function (item) {
      rail.appendChild(scopeButton(item[0], item[1], item[2]));
      strip.appendChild(scopeButton(item[0], item[1], item[2]));
    });
  }
  function renderResults() {
    var all = gather();
    var query = q.trim();
    var shown = query ? all.slice(0, 40) : all;
    hits = shown;
    var html = shown.map(function (hit, i) {
      var on = same(hit, reading) ? " is-on" : "";
      return '<button type="button" class="arc-row' + on + '" data-i="' + i + '"><span class="arc-juan">' + esc(hit.juan) + '</span><span class="arc-snippet">' + marked(hit.snippet, query) + "</span></button>";
    }).join("");
    if (!html) html = '<p class="arc-count">没有命中。</p>';
    index.innerHTML = html;
    blocks.innerHTML = html;
    var line = !query
      ? (scope === "zhouyi" ? "周易 · " + all.length + " 卦" : scope + " · " + all.length + " 种")
      : (all.length > shown.length ? "命中 " + all.length + " 条，这里显示前 " + shown.length + " 条" : "命中 " + all.length + " 条");
    count.textContent = line;
    countM.textContent = line;
  }
  function renderSuggest() {
    var query = q.trim();
    var groups = (!query || suggestClosed) ? [] : suggestGroups();
    var html = "";
    var i = 0;
    flatSuggest = [];
    groups.forEach(function (group) {
      html += "<p>" + esc(group.label) + "</p>";
      group.items.forEach(function (item) {
        flatSuggest.push(item);
        html += '<button type="button" data-i="' + i + '">' + esc(item.snippet) + "</button>";
        i += 1;
      });
    });
    suggest.innerHTML = html;
    suggestM.innerHTML = html;
    var show = !!html;
    suggest.hidden = !show;
    suggestM.hidden = !show;
    box.setAttribute("aria-expanded", show ? "true" : "false");
    boxM.setAttribute("aria-expanded", show ? "true" : "false");
    cursor = -1;
  }
  function closeSuggest() {
    suggestClosed = true;
    cursor = -1;
    suggest.hidden = true;
    suggestM.hidden = true;
    box.setAttribute("aria-expanded", "false");
    boxM.setAttribute("aria-expanded", "false");
  }
  function move(delta) {
    var buttons = (phone() ? suggestM : suggest).querySelectorAll("button");
    if (!buttons.length) return;
    cursor = (cursor + delta + buttons.length) % buttons.length;
    [suggest, suggestM].forEach(function (node) {
      node.querySelectorAll("button").forEach(function (button, idx) {
        button.classList.toggle("is-hot", idx === cursor);
      });
    });
  }

  function sourceName(kind) {
    if (kind === "book") return "未收录原文";
    return typeof ZHOUYI_SOURCE !== "undefined" ? ZHOUYI_SOURCE : "维基文库《周易》";
  }
  function fillVersion(select, kind) {
    select.innerHTML = "";
    var option = document.createElement("option");
    option.textContent = sourceName(kind);
    select.appendChild(option);
  }
  function renderGuaInto(root, gua) {
    root.innerHTML = "";
    var title = document.createElement("h2");
    title.textContent = gua.name;
    root.appendChild(title);
    var meta = document.createElement("p");
    meta.className = "arc-label";
    meta.textContent = juanOf(gua.n) + " · 第 " + gua.n + " 卦 · 上卦" + (gua.upper || "") + " · 下卦" + (gua.lower || "");
    root.appendChild(meta);
    partsOf(gua).forEach(function (part) {
      var section = document.createElement("section");
      section.setAttribute("data-part", part.key);
      var label = document.createElement("p");
      label.className = "arc-label";
      label.textContent = part.label;
      section.appendChild(label);
      var line = document.createElement("p");
      line.className = "arc-line";
      line.setAttribute("data-plain", part.text);
      appendTerms(line, part.text);
      section.appendChild(line);
      if (part.extra) {
        var extra = document.createElement("p");
        extra.className = "arc-line";
        extra.setAttribute("data-plain", part.extra);
        appendTerms(extra, part.extra);
        section.appendChild(extra);
      }
      root.appendChild(section);
    });
  }
  function renderBookInto(root, book) {
    root.innerHTML = "";
    var title = document.createElement("h2");
    title.textContent = book.title;
    root.appendChild(title);
    var boxMeta = document.createElement("div");
    boxMeta.className = "arc-meta";
    function para(value) {
      var p = document.createElement("p");
      p.textContent = value;
      boxMeta.appendChild(p);
    }
    para("部类：" + (book.categoryName || ""));
    para(book.desc || "");
    para("未收录原文");
    if (book.link) {
      var p = document.createElement("p");
      var link = document.createElement("a");
      link.href = book.link;
      link.textContent = "查看收录";
      p.appendChild(link);
      boxMeta.appendChild(p);
    }
    root.appendChild(boxMeta);
  }
  function glossHtml(gua, part) {
    var bai = (typeof BAIHUA !== "undefined" && BAIHUA[gua.n - 1]) || "";
    var html = '<p class="arc-tag">本站整理 · 不是经文</p>';
    if (part !== "guaci") html += "<p>本站只有这一卦的卦辞白话，没有这一段的逐句译文。</p>";
    html += '<p class="arc-bai">' + (bai ? esc(bai) : "待补") + "</p>";
    var names = conceptNames(gua);
    html += '<section class="arc-learn"><h2>相关学习概念</h2><p class="arc-flag">延伸学习 · 不是原文注释</p>';
    if (!names.length) html += "<p>这一卦没有可核对的学习概念。</p>";
    else {
      html += "<p>";
      names.forEach(function (name) {
        html += '<button type="button" class="arc-term" data-term="' + esc(name) + '">' + esc(name) + "</button>";
      });
      html += "</p>";
    }
    html += "</section>";
    return html;
  }
  function align(root, part) {
    if (!root) return;
    var el = root.querySelector('[data-part="' + part + '"]') || root.querySelector("[data-part]");
    function go() {
      if (!el) return;
      root.scrollTop = Math.max(0, el.offsetTop - 8);
    }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
        else go();
      });
    });
  }
  function renderChapters(gua) {
    chapMenu.innerHTML = "";
    if (!gua) {
      chapMenu.innerHTML = "<p>这本书没有收录原文，没有章节。</p>";
      return;
    }
    partsOf(gua).forEach(function (part) {
      var button = document.createElement("button");
      button.type = "button";
      button.setAttribute("data-part", part.key);
      button.textContent = part.label;
      chapMenu.appendChild(button);
    });
  }
  function renderChapDrawer(gua) {
    chapBody.innerHTML = "";
    if (gua) {
      var secs = document.createElement("div");
      secs.className = "arc-secs";
      partsOf(gua).forEach(function (part) {
        var button = document.createElement("button");
        button.type = "button";
        button.setAttribute("data-part", part.key);
        button.textContent = part.label;
        secs.appendChild(button);
      });
      chapBody.appendChild(secs);
    } else {
      var empty = document.createElement("p");
      empty.textContent = "这本书没有收录原文，没有章节。";
      chapBody.appendChild(empty);
    }
    if (typeof ZHOUYI === "undefined") return;
    var grid = document.createElement("div");
    grid.className = "arc-grid";
    grid.id = "arc-grid";
    ZHOUYI.forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.setAttribute("data-n", String(item.n));
      button.textContent = item.name;
      if (gua && item.n === gua.n) button.classList.add("is-on");
      grid.appendChild(button);
    });
    chapBody.appendChild(grid);
    var filter = document.getElementById("arc-gua-q").value.trim();
    grid.querySelectorAll("button").forEach(function (button) {
      button.hidden = !!(filter && button.textContent.indexOf(filter) < 0);
    });
  }
  function renderReading() {
    var gua = reading.type === "gua" ? guaBy(reading.n) : null;
    var book = reading.type === "book" ? bookBy(reading.id) : null;
    if (reading.type === "gua" && gua) reading.n = gua.n;
    fillVersion(document.getElementById("arc-ver"), reading.type);
    fillVersion(document.getElementById("arc-ver-m"), reading.type);
    var title = gua ? gua.name : book ? book.title : "阅读";
    document.getElementById("arc-read-title").textContent = title;
    if (gua) {
      renderGuaInto(text, gua);
      renderGuaInto(immerseBody, gua);
      var html = glossHtml(gua, reading.part || "guaci");
      gloss.innerHTML = html;
      noteBody.innerHTML = html;
    } else if (book) {
      renderBookInto(text, book);
      renderBookInto(immerseBody, book);
      gloss.innerHTML = "<p>未收录原文</p>";
      noteBody.innerHTML = "<p>未收录原文</p>";
    } else {
      text.textContent = "没有可阅读的原文。";
      immerseBody.textContent = "没有可阅读的原文。";
    }
    var showNote = noteOn && !!gua;
    pane.classList.toggle("is-note", showNote);
    document.getElementById("arc-note-btn").setAttribute("aria-pressed", showNote ? "true" : "false");
    renderChapters(gua);
    renderChapDrawer(gua);
    align(text, reading.part || "guaci");
    align(immerseBody, reading.part || "guaci");
    writeUrl();
  }
  function openHit(hit, fromHand) {
    if (!hit) return;
    reading = hit.type === "book"
      ? { type: "book", id: hit.id, part: "" }
      : { type: "gua", n: hit.n, part: hit.part || "guaci" };
    closeSuggest();
    renderResults();
    renderReading();
    if (fromHand || phone()) {
      immerse.classList.add("is-open");
      immerse.setAttribute("aria-hidden", "false");
      lock(true);
    }
  }
  function writeUrl() {
    var url = new URL(location.href);
    if (q.trim()) url.searchParams.set("q", q.trim());
    else url.searchParams.delete("q");
    url.searchParams.set("scope", scope);
    if (reading.type === "gua") {
      url.searchParams.set("n", String(reading.n));
      url.searchParams.set("part", reading.part || "guaci");
    }
    if (noteOn) url.searchParams.set("note", "1");
    else url.searchParams.delete("note");
    history.replaceState(null, "", url);
  }
  function lock(on) {
    document.body.classList.toggle("arc-lock", !!on);
  }
  function drawerOpen() {
    return drawerChap.classList.contains("is-open") || drawerNote.classList.contains("is-open");
  }
  function closeDrawers() {
    drawerChap.classList.remove("is-open", "is-tall");
    drawerNote.classList.remove("is-open", "is-tall");
    document.getElementById("arc-expand-chap").textContent = "展开";
    document.getElementById("arc-expand-note").textContent = "展开";
    veil.hidden = true;
    drawerChap.setAttribute("aria-hidden", "true");
    drawerNote.setAttribute("aria-hidden", "true");
    if (!immerse.classList.contains("is-open")) lock(false);
  }
  function openDrawer(node) {
    closeDrawers();
    node.classList.add("is-open");
    node.setAttribute("aria-hidden", "false");
    veil.hidden = false;
    lock(true);
    if (immerse.classList.contains("is-open")) immerse.classList.add("is-open");
  }
  function hidePop() {
    pop.hidden = true;
    pop.classList.remove("is-in");
  }
  function showPop(name, anchor) {
    var gua = reading.type === "gua" ? guaBy(reading.n) : null;
    pop.innerHTML = "";
    var head = document.createElement("p");
    var strong = document.createElement("strong");
    strong.textContent = name;
    head.appendChild(strong);
    pop.appendChild(head);
    var defined = defOf(name);
    if (defined) {
      var line = document.createElement("p");
      var tag = document.createElement("span");
      tag.className = "arc-tag";
      tag.textContent = "本站整理";
      line.appendChild(tag);
      line.appendChild(document.createTextNode(" " + defined));
      pop.appendChild(line);
    }
    var relation = relationOf(name, gua);
    if (relation) {
      var lineR = document.createElement("p");
      lineR.textContent = relation;
      pop.appendChild(lineR);
    }
    var course = document.createElement("p");
    var link = document.createElement("a");
    link.href = "../../yili/gua/";
    link.textContent = "前往对应课程";
    course.appendChild(link);
    pop.appendChild(course);
    var passage = passageOf(name, gua);
    if (passage) {
      var lineP = document.createElement("p");
      lineP.textContent = passage;
      pop.appendChild(lineP);
    }
    var close = document.createElement("button");
    close.type = "button";
    close.textContent = "关闭";
    close.addEventListener("click", hidePop);
    pop.appendChild(close);
    pop.hidden = false;
    if (phone()) {
      pop.classList.add("is-in");
      noteBody.insertBefore(pop, noteBody.firstChild);
      pop.style.left = "";
      pop.style.top = "";
      if (!drawerNote.classList.contains("is-open")) openDrawer(drawerNote);
    } else {
      pop.classList.remove("is-in");
      document.body.appendChild(pop);
      var rect = anchor.getBoundingClientRect();
      pop.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - 320)) + "px";
      pop.style.top = Math.max(8, Math.min(rect.bottom + 6, window.innerHeight - 240)) + "px";
    }
  }

  function onQuery(input, other) {
    input.addEventListener("input", function () {
      if (syncing) return;
      syncing = true;
      other.value = input.value;
      syncing = false;
      q = input.value.trim();
      suggestClosed = false;
      renderResults();
      renderSuggest();
      writeUrl();
    });
    input.addEventListener("pointerdown", function () {
      if (!input.value.trim()) return;
      q = input.value.trim();
      suggestClosed = false;
      renderSuggest();
    });
    input.addEventListener("focus", function () {
      if (!q.trim()) return;
      suggestClosed = false;
      renderSuggest();
    });
    input.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
      else if (event.key === "ArrowUp") { event.preventDefault(); move(-1); }
      else if (event.key === "Enter") {
        event.preventDefault();
        if (cursor >= 0 && flatSuggest[cursor]) openHit(flatSuggest[cursor], input === boxM);
        closeSuggest();
      } else if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeSuggest();
      }
    });
  }
  function onSuggest(node, fromHand) {
    node.addEventListener("pointerdown", function (event) {
      var button = event.target.closest ? event.target.closest("button") : null;
      if (!button) return;
      event.preventDefault();
      openHit(flatSuggest[Number(button.getAttribute("data-i"))], fromHand);
    });
  }
  function onRows(node, fromHand) {
    node.addEventListener("click", function (event) {
      var button = event.target.closest ? event.target.closest(".arc-row") : null;
      if (!button) return;
      openHit(hits[Number(button.getAttribute("data-i"))], fromHand);
    });
  }

  box.value = q;
  boxM.value = q;
  onQuery(box, boxM);
  onQuery(boxM, box);
  onSuggest(suggest, false);
  onSuggest(suggestM, true);
  onRows(index, false);
  onRows(blocks, true);
  document.getElementById("arc-form").addEventListener("submit", function (event) { event.preventDefault(); closeSuggest(); });
  document.getElementById("arc-form-m").addEventListener("submit", function (event) { event.preventDefault(); closeSuggest(); });
  document.addEventListener("pointerdown", function (event) {
    var target = event.target;
    if (target === box || target === boxM) return;
    if (suggest.contains(target) || suggestM.contains(target)) return;
    if (!suggest.hidden || !suggestM.hidden) closeSuggest();
    if (!chapMenu.hidden && !chapMenu.contains(target) && target !== document.getElementById("arc-chap-btn")) {
      chapMenu.hidden = true;
      document.getElementById("arc-chap-btn").setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (!pop.hidden) { event.preventDefault(); hidePop(); return; }
    if (drawerOpen()) { event.preventDefault(); closeDrawers(); return; }
    if (!suggest.hidden || !suggestM.hidden) { event.preventDefault(); closeSuggest(); }
  });
  document.getElementById("arc-chap-btn").addEventListener("click", function () {
    var open = chapMenu.hidden;
    chapMenu.hidden = !open;
    this.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      var rect = this.getBoundingClientRect();
      chapMenu.style.top = (rect.bottom + 4) + "px";
      chapMenu.style.left = rect.left + "px";
    }
  });
  chapMenu.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest("button") : null;
    if (!button || reading.type !== "gua") return;
    reading.part = button.getAttribute("data-part");
    chapMenu.hidden = true;
    document.getElementById("arc-chap-btn").setAttribute("aria-expanded", "false");
    renderReading();
  });
  document.getElementById("arc-note-btn").addEventListener("click", function () {
    noteOn = !noteOn;
    renderReading();
  });
  document.getElementById("arc-open-chap").addEventListener("click", function () { openDrawer(drawerChap); });
  document.getElementById("arc-open-note").addEventListener("click", function () {
    noteOn = true;
    renderReading();
    openDrawer(drawerNote);
  });
  document.getElementById("arc-close-chap").addEventListener("click", closeDrawers);
  document.getElementById("arc-close-note").addEventListener("click", closeDrawers);
  veil.addEventListener("click", closeDrawers);
  document.getElementById("arc-back").addEventListener("click", function () {
    immerse.classList.remove("is-open");
    immerse.setAttribute("aria-hidden", "true");
    closeDrawers();
  });
  chapBody.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest("button") : null;
    if (!button) return;
    if (button.getAttribute("data-n")) {
      openHit({ type: "gua", n: Number(button.getAttribute("data-n")), part: "guaci" }, true);
    } else if (button.getAttribute("data-part") && reading.type === "gua") {
      reading.part = button.getAttribute("data-part");
      renderReading();
      immerse.classList.add("is-open");
    }
    closeDrawers();
  });
  document.getElementById("arc-gua-q").addEventListener("input", function () {
    var query = this.value.trim();
    document.querySelectorAll("#arc-grid button").forEach(function (button) {
      button.hidden = !!(query && button.textContent.indexOf(query) < 0);
    });
  });
  function bindTall(drawer, button, grip) {
    button.addEventListener("click", function () {
      var tall = drawer.classList.toggle("is-tall");
      button.textContent = tall ? "收起" : "展开";
    });
    var startY = 0;
    grip.addEventListener("pointerdown", function (event) { startY = event.clientY; });
    grip.addEventListener("pointerup", function (event) {
      var dy = startY - event.clientY;
      if (dy > 36) { drawer.classList.add("is-tall"); button.textContent = "收起"; }
      else if (dy < -36) { drawer.classList.remove("is-tall"); button.textContent = "展开"; }
    });
  }
  bindTall(drawerChap, document.getElementById("arc-expand-chap"), document.getElementById("arc-grip-chap"));
  bindTall(drawerNote, document.getElementById("arc-expand-note"), document.getElementById("arc-grip-note"));
  document.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest(".arc-term") : null;
    if (!button) return;
    showPop(button.getAttribute("data-term"), button);
  });

  if (reduce) {
    immerse.style.transition = "none";
    drawerChap.style.transition = "none";
    drawerNote.style.transition = "none";
  }
  immerse.setAttribute("aria-hidden", "true");
  drawerChap.setAttribute("aria-hidden", "true");
  drawerNote.setAttribute("aria-hidden", "true");
  renderScopes();
  renderResults();
  renderSuggest();
  renderReading();
  function toggleScopes() {
    rail.hidden = !rail.hidden;
    var open = rail.hidden ? "false" : "true";
    var deskBtn = document.getElementById("arc-scopes");
    var handBtn = document.getElementById("arc-scopes-m");
    if (deskBtn) deskBtn.setAttribute("aria-expanded", open);
    if (handBtn) handBtn.setAttribute("aria-expanded", open);
  }
  var scopeBtn = document.getElementById("arc-scopes");
  var scopeBtnM = document.getElementById("arc-scopes-m");
  if (scopeBtn) scopeBtn.addEventListener("click", toggleScopes);
  if (scopeBtnM) scopeBtnM.addEventListener("click", toggleScopes);
})();
