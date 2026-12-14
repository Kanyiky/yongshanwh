/* 八字报告。出生资料只留在这一页。data-bazi-mode 决定显示哪些段落。 */
var BaziReport = (function () {
  function esc(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function meters(elements) {
    var max = 1;
    ["木", "火", "土", "金", "水"].forEach(function (name) { if (elements[name] > max) max = elements[name]; });
    return '<div class="meters">' + ["木", "火", "土", "金", "水"].map(function (name) {
      var width = Math.round(elements[name] / max * 100);
      return '<div class="meter"><span>' + name + '</span><span class="track"><i style="width:' + width + '%"></i></span><b>' + elements[name] + "</b></div>";
    }).join("") + "</div>";
  }

  function pillars(variant) {
    var order = [["year", "年柱"], ["month", "月柱"], ["day", "日柱"], ["time", "时柱"]];
    return '<ol class="stems">' + order.map(function (item) {
      var pillar = variant.pillars[item[0]];
      if (!pillar) return '<li class="stem"><em>时</em><strong>未知</strong><span class="pillar-note">不使用默认时辰</span></li>';
      return '<li class="stem"><em>' + item[1].slice(0, 1) + "</em><strong>" + esc(pillar.gz) + '</strong><span class="pillar-note">' + esc(pillar.stemGod) + " · 藏干 " + esc(pillar.hide.join(" ")) + " · " + esc(pillar.nayin) + "</span></li>";
    }).join("") + "</ol>";
  }

  function paragraphs(section) {
    return section.paragraphs.map(function (paragraph) {
      return "<p>" + esc(paragraph.text) + '</p><p class="basis">依据：' + esc(paragraph.basis) + "</p>";
    }).join("");
  }

  function dayun(variant) {
    return "<ul class=\"dayun\">" + BaziText.dayunLines(variant).map(function (line) {
      return "<li><span>" + esc(line) + "</span></li>";
    }).join("") + "</ul>";
  }

  function flows(variant, hourUnknown) {
    return '<div class="flows">' + variant.flows.map(function (row) {
      if (row.missing) return '<div class="flow"><b>' + row.year + '</b><span>大运列表未收录</span></div>';
      var extra = hourUnknown ? "" : "<span>大运" + esc(row.dayun) + "</span>";
      return '<div class="flow"><b>' + row.year + "</b><span>" + esc(row.gz) + "</span>" + extra + "<span>天干十神" + esc(row.stemGod) + "</span></div>";
    }).join("") + "</div>";
  }

  function wants(mode, title) {
    if (mode === "wealth") return title === "事业" || title === "财运";
    if (mode === "love") return title === "感情";
    return true;
  }

  function render(result, out, mode) {
    mode = mode || "full";
    if (!result.ok) {
      out.innerHTML = '<p class="warn">' + esc(result.error) + "</p>";
      return;
    }
    var title = mode === "wealth" ? "财运与事业" : mode === "love" ? "个人感情" : "八字报告";
    var html = '<header class="report-cover"><p class="report-en">BAZI ARCHIVE</p><h2 class="report-title" tabindex="-1">' + title + '</h2><div class="report-head">';
    if (result.name) html += "<p>称呼：" + esc(result.name) + "</p>";
    html += "<p>性别：" + esc(result.genderLabel) + "</p><p>" + esc(result.calendarNote) + "</p>";
    if (result.trueSun.note) html += "<p>" + esc(result.trueSun.note) + "</p>";
    html += "<p>" + (result.sect === 1 ? "23点起，日柱进一日。" : "23点到24点，日柱仍算当天。") + "</p>";
    if (mode === "wealth") html += "<p>这里只根据财星、格局、大运和流年来写。不是投资建议，也不保证财富。</p>";
    if (mode === "love") html += "<p>个人感情只看这张盘里的配偶星：男命看财星，女命看官星。不按生肖下判断。</p>";
    result.warnings.forEach(function (warning) { html += '<p class="warn">' + esc(warning) + "</p>"; });
    html += "</div>";
    if (result.variants[0]) html += pillars(result.variants[0]);
    html += "</header><div class=\"report-body\">";
    result.variants.forEach(function (variant, index) {
      if (result.variants.length > 1 || result.hourUnknown) {
        html += "<h3>" + esc((result.variants.length > 1 ? "时段 " + (index + 1) + " " : "") + variant.label) + "</h3>";
      }
      html += "<p>" + esc(variant.lunarText) + "</p><p class=\"basis\">" + esc(variant.jieNote) + "</p>";
      html += "<h3>四柱命盘</h3>" + pillars(variant);
      BaziText.describe(result, variant).forEach(function (section) {
        if (!wants(mode, section.title)) return;
        html += '<details class="ms-fold" open><summary>' + esc(section.title) + "</summary>";
        if (section.title === "五行分布") html += meters(variant.elements);
        html += paragraphs(section) + "</details>";
      });
      if (mode !== "love") {
        html += '<details class="ms-fold" open><summary>大运</summary>' + dayun(variant) + "</details>";
        html += '<details class="ms-fold" open><summary>流年</summary><p class="basis">' + esc(BaziText.flowLines(variant, result.hourUnknown)[0]) + "</p>" + flows(variant, result.hourUnknown) + "</details>";
      }
    });
    html += '<div class="report-actions no-print"><button class="act copy-report" type="button">复制结果</button><button class="act print-report" type="button">打印 / 保存 PDF</button></div><p class="basis no-print copy-status"></p>';
    html += '<p class="no-print"><button class="reopen" type="button">重新填写</button></p>';
    html += "<p class=\"disclaimer\">结果属传统文化解释体系，非科学预测。十神与格局短句来自本站固定表，不是古籍原文。</p>";
    html += '<p class="basis">延伸：<a href="../yili/ganzhi/">干支</a> · <a href="../yili/wuxing/">五行</a> · <a href="../library/">典籍库</a></p></div>';
    out.innerHTML = html;
    var rail = document.createElement("aside");
    rail.className = "chapter-rail";
    var nav = document.createElement("nav");
    nav.className = "chapter-nav";
    var shortName = {
      "四柱命盘": "命盘",
      "五行分布": "五行",
      "十神关系": "十神",
      "命局格局": "格局"
    };
    out.querySelectorAll("h3, .ms-fold > summary").forEach(function (node, i) {
      var text = (node.textContent || "").trim();
      if (!text || text.indexOf("时段") === 0) return;
      var target = node.closest(".ms-fold") || node;
      if (target.id && document.getElementById(target.id) !== target) target.id = "";
      if (!target.id) target.id = "sec-" + i;
      var link = document.createElement("a");
      link.href = "#" + target.id;
      link.textContent = shortName[text] || text;
      nav.appendChild(link);
    });
    rail.appendChild(nav);
    var layout = document.createElement("div");
    layout.className = "report-layout";
    layout.appendChild(rail);
    while (out.firstChild) layout.appendChild(out.firstChild);
    out.appendChild(layout);
    var tool = out.closest(".tool");
    if (tool) tool.classList.add("has-result");
    out.querySelector(".copy-report").addEventListener("click", function () {
      var text = out.innerText;
      var done = function () { out.querySelector(".copy-status").textContent = "已复制到剪贴板。"; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      else { fallbackCopy(text); done(); }
    });
    out.querySelector(".print-report").addEventListener("click", function () { window.print(); });
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }

  return { render: render };
})();

(function () {
  var form = document.getElementById("bazi-form");
  var out = document.getElementById("bazi-report");
  if (!form || !out || !form.querySelector("[data-field]")) return;
  var mode = document.body.getAttribute("data-bazi-mode") || "full";
  BirthForm.bind(form);

  function reportHref(input) {
    var q = new URLSearchParams();
    q.set("mode", mode);
    q.set("gender", input.gender || "");
    q.set("cal", input.calendar || "solar");
    q.set("y", input.year || "");
    q.set("m", input.month || "");
    q.set("d", input.day || "");
    q.set("h", input.hour || "");
    q.set("min", input.minute || "");
    if (input.hourUnknown) q.set("hu", "1");
    if (input.sect === 1) q.set("sect", "1");
    if (input.leap) q.set("leap", "1");
    if (input.trueSun) q.set("ts", "1");
    if (input.longitude) q.set("lon", input.longitude);
    var base = location.pathname.indexOf("caiyun") >= 0 ? "../bazi/report/" : "report/";
    return base + "?" + q.toString();
  }

  function paint() {
    var input = BirthForm.read(form);
    var result = BaziCore.chart(input);
    if (result.ok && window.BirthStore) BirthStore.save(input);
    location.href = reportHref(input);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    paint();
  });

  function apply(data) {
    var nameField = form.querySelector('[data-field="name"]');
    if (nameField) nameField.value = "";
    form.querySelector('[data-field="gender"]').value = data.gender;
    form.querySelector('[data-field="cal"]').value = "solar";
    form.querySelector('[data-field="leap"]').checked = false;
    form.querySelector('[data-field="year"]').value = data.year;
    form.querySelector('[data-field="month"]').value = data.month;
    form.querySelector('[data-field="day"]').value = data.day;
    form.querySelector('[data-field="hour"]').value = data.hour;
    form.querySelector('[data-field="minute"]').value = data.minute;
    form.querySelector('[data-field="hour-unknown"]').checked = false;
    form.querySelector('[data-field="sect"]').checked = false;
    form.querySelector('[data-field="true-sun"]').checked = false;
    BirthForm.sync(form);
    paint(false);
  }

  var sample1 = document.getElementById("sample-1");
  var sample2 = document.getElementById("sample-2");
  if (sample1) sample1.addEventListener("click", function () {
    apply({ gender: "male", year: 2005, month: 12, day: 23, hour: 8, minute: 37 });
  });
  if (sample2) sample2.addEventListener("click", function () {
    apply({ gender: "female", year: 1981, month: 1, day: 29, hour: 23, minute: 37 });
  });
})();
