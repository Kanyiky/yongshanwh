/* 八字表单与报告。出生资料只留在这一页，不写入网址。 */
(function () {
  var form = document.getElementById("bazi-form");
  var out = document.getElementById("bazi-report");
  if (!form || !out) return;

  var hourBox = document.getElementById("hour-unknown");
  var trueBox = document.getElementById("true-sun");
  var cal = document.getElementById("cal");
  var leap = document.getElementById("leap");
  var city = document.getElementById("city");

  function esc(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function sync() {
    var unknown = hourBox.checked;
    ["hour", "minute"].forEach(function (id) {
      document.getElementById(id).disabled = unknown;
    });
    trueBox.disabled = unknown;
    city.disabled = unknown;
    document.getElementById("lon").disabled = unknown || !trueBox.checked;
    leap.disabled = cal.value !== "lunar";
    if (cal.value !== "lunar") leap.checked = false;
    if (unknown) trueBox.checked = false;
  }

  city.addEventListener("change", function () {
    if (city.value) document.getElementById("lon").value = city.value;
  });
  [hourBox, trueBox, cal].forEach(function (node) { node.addEventListener("change", sync); });
  sync();

  function read() {
    return {
      name: document.getElementById("name").value,
      gender: document.getElementById("gender").value,
      calendar: cal.value,
      leap: leap.checked,
      year: document.getElementById("year").value,
      month: document.getElementById("month").value,
      day: document.getElementById("day").value,
      hour: document.getElementById("hour").value,
      minute: document.getElementById("minute").value,
      hourUnknown: hourBox.checked,
      sect: document.getElementById("sect").checked ? 1 : 2,
      trueSun: trueBox.checked,
      longitude: document.getElementById("lon").value
    };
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
    return '<div class="pillars">' + order.map(function (item) {
      var pillar = variant.pillars[item[0]];
      if (!pillar) return '<article class="pillar"><p class="pillar-label">时柱</p><p class="pillar-gz">未知</p><p>不使用默认时辰</p></article>';
      return '<article class="pillar"><p class="pillar-label">' + item[1] + '</p><p class="pillar-gz">' + esc(pillar.gz) + "</p><p>" + esc(pillar.stemGod) + "</p><p>藏干 " + esc(pillar.hide.join(" ")) + "</p><p>" + esc(pillar.nayin) + "</p></article>";
    }).join("") + "</div>";
  }

  function paragraphs(section) {
    return section.paragraphs.map(function (paragraph) {
      return "<p>" + esc(paragraph.text) + '</p><p class="basis">依据：' + esc(paragraph.basis) + "</p>";
    }).join("");
  }

  function dayun(variant) {
    var lines = BaziText.dayunLines(variant);
    return "<ul class=\"dayun\">" + lines.map(function (line) {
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

  function render(result) {
    if (!result.ok) {
      out.innerHTML = '<p class="warn">' + esc(result.error) + "</p>";
      return;
    }
    var html = '<h2 id="report-title" tabindex="-1">八字报告</h2><div class="report-head">';
    if (result.name) html += "<p>称呼：" + esc(result.name) + "</p>";
    html += "<p>性别：" + esc(result.genderLabel) + "</p><p>" + esc(result.calendarNote) + "</p>";
    if (result.trueSun.note) html += "<p>" + esc(result.trueSun.note) + "</p>";
    html += "<p>" + (result.sect === 1 ? "23点起，日柱进一日。" : "23点到24点，日柱仍算当天。") + "</p>";
    result.warnings.forEach(function (warning) { html += '<p class="warn">' + esc(warning) + "</p>"; });
    html += "</div>";
    result.variants.forEach(function (variant, index) {
      if (result.variants.length > 1 || result.hourUnknown) {
        html += "<h3>" + esc((result.variants.length > 1 ? "时段 " + (index + 1) + " " : "") + variant.label) + "</h3>";
      }
      html += "<p>" + esc(variant.lunarText) + "</p><p class=\"basis\">" + esc(variant.jieNote) + "</p>";
      html += "<h3>四柱命盘</h3>" + pillars(variant);
      BaziText.describe(result, variant).forEach(function (section) {
        html += "<section><h3>" + esc(section.title) + "</h3>";
        if (section.title === "五行分布") html += meters(variant.elements);
        html += paragraphs(section) + "</section>";
      });
      html += "<section><h3>大运</h3>" + dayun(variant) + "</section>";
      html += "<section><h3>流年</h3><p class=\"basis\">" + esc(BaziText.flowLines(variant, result.hourUnknown)[0]) + "</p>" + flows(variant, result.hourUnknown) + "</section>";
    });
    html += '<div class="report-actions no-print"><button class="btn" type="button" id="copy-report">复制结果</button><button class="btn" type="button" id="print-report">打印 / 保存 PDF</button></div><p class="basis no-print" id="copy-status"></p>';
    html += "<p class=\"disclaimer\">结果属传统文化解释体系，非科学预测。</p>";
    out.innerHTML = html;
    document.getElementById("report-title").focus();
    document.getElementById("copy-report").addEventListener("click", function () {
      var text = BaziText.plain(result);
      var done = function () { document.getElementById("copy-status").textContent = "已复制到剪贴板。"; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else {
        fallbackCopy(text);
        done();
      }
    });
    document.getElementById("print-report").addEventListener("click", function () { window.print(); });
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    render(BaziCore.chart(read()));
  });

  function apply(data) {
    document.getElementById("name").value = "";
    document.getElementById("gender").value = data.gender;
    cal.value = "solar";
    leap.checked = false;
    document.getElementById("year").value = data.year;
    document.getElementById("month").value = data.month;
    document.getElementById("day").value = data.day;
    document.getElementById("hour").value = data.hour;
    document.getElementById("minute").value = data.minute;
    hourBox.checked = false;
    document.getElementById("sect").checked = false;
    trueBox.checked = false;
    sync();
    render(BaziCore.chart(read()));
  }

  document.getElementById("sample-1").addEventListener("click", function () {
    apply({ gender: "male", year: 2005, month: 12, day: 23, hour: 8, minute: 37 });
  });
  document.getElementById("sample-2").addEventListener("click", function () {
    apply({ gender: "female", year: 1981, month: 1, day: 29, hour: 23, minute: 37 });
  });
})();
