/* 紫微十二宫。手机用同一张四乘四的盘，格子内换行，不横向滚动。 */
(function () {
  var form = document.getElementById("ziwei-form");
  var out = document.getElementById("ziwei-report");
  if (!form || !out) return;

  function esc(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function starLine(list) {
    if (!list.length) return "";
    return list.map(function (star) {
      var extra = (star.brightness || "") + (star.mutagen ? "化" + star.mutagen : "");
      return star.name + (extra ? "·" + extra : "");
    }).join(" ");
  }

  function render(chart) {
    if (!chart.ok) {
      out.innerHTML = '<p class="warn">' + esc(chart.error) + "</p>";
      return;
    }
    var cells = chart.palaces.map(function (palace) {
      return '<article class="zw-cell" style="grid-column:' + palace.column + ";grid-row:" + palace.row + '"><p class="zw-name">' + esc(palace.name) + (palace.body ? " · 身宫" : "") + "</p><p>" + esc(palace.stem + palace.branch) + "</p><p class=\"zw-star\">" + esc(starLine(palace.major) || "无主星") + "</p><p class=\"zw-minor\">" + esc(starLine(palace.minor)) + "</p><p class=\"zw-minor\">" + (palace.decadal ? "大限 " + palace.decadal.start + "–" + palace.decadal.end + " " + esc(palace.decadal.ganZhi) : "") + "</p></article>";
    }).join("");
    var center = '<div class="zw-cell zw-center"><p>' + esc(chart.fiveElementsClass) + "</p><p>命主 " + esc(chart.soul) + "</p><p>身主 " + esc(chart.body) + "</p><p>命宫" + esc(chart.soulBranch) + " · 身宫" + esc(chart.bodyBranch) + "</p></div>";
    var ordered = chart.palaces.slice().sort(function (a, b) { return a.row - b.row || a.column - b.column; });
    var reading = '<div class="zw-read">' + ordered.map(function (palace) {
      return '<article class="zw-card"><h3>' + esc(palace.name) + (palace.body ? " · 身宫" : "") + " · " + esc(palace.stem + palace.branch) + "</h3><p>" + esc(starLine(palace.major) || "无主星") + '</p><p class="basis">' + esc(starLine(palace.minor)) + (palace.decadal ? " · 大限 " + palace.decadal.start + "–" + palace.decadal.end + " " + palace.decadal.ganZhi : "") + "</p></article>";
    }).join("") + "</div>";
    var map = "";
    for (var row = 1; row <= 4; row++) {
      for (var col = 1; col <= 4; col++) {
        if (row === 2 && col === 2) {
          map += '<i class="is-mid" style="grid-column:2 / span 2;grid-row:2 / span 2">' + esc(chart.fiveElementsClass) + "</i>";
        }
        if ((row === 2 || row === 3) && (col === 2 || col === 3)) continue;
        var found = null;
        chart.palaces.forEach(function (palace) { if (palace.column === col && palace.row === row) found = palace; });
        map += '<i style="grid-column:' + col + ";grid-row:" + row + '">' + esc(found ? found.name : "") + "</i>";
      }
    }
    var notes = ZiweiText.notes(chart).map(function (note) {
      return "<p>" + esc(note.text) + '</p><p class="basis">依据：' + esc(note.basis) + "</p>";
    }).join("");
    out.innerHTML = '<h2 class="report-title" tabindex="-1">紫微命盘</h2><p>' + esc(chart.gender) + " · 公历 " + esc(chart.solar) + " · 农历 " + esc(chart.lunar) + "</p><p>" + esc(chart.time) + " " + esc(chart.timeRange) + " · " + esc(chart.chineseDate) + "</p><p class=\"basis\">这张盘按 iztro 的默认规则排出，时辰用十二时辰。不另称流派。</p><div class=\"zw-board\">" + cells + center + '</div><div class="zw-map">' + map + "</div>" + reading + '<section><h3>宫位与主星</h3>' + notes + '</section><p class="no-print"><button class="btn reopen" type="button">重新填写</button></p><p class="disclaimer">结果属传统文化解释体系，非科学预测。</p>';
    var tool = out.closest(".tool");
    if (tool) tool.classList.add("has-result");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    render(ZiweiCore.chart({
      year: document.getElementById("zw-year").value,
      month: document.getElementById("zw-month").value,
      day: document.getElementById("zw-day").value,
      timeIndex: document.getElementById("zw-time").value,
      gender: document.getElementById("zw-gender").value
    }));
  });

  document.getElementById("zw-sample-1").addEventListener("click", function () {
    document.getElementById("zw-year").value = 2000;
    document.getElementById("zw-month").value = 8;
    document.getElementById("zw-day").value = 16;
    document.getElementById("zw-time").value = "2";
    document.getElementById("zw-gender").value = "女";
    render(ZiweiCore.chart({ year: 2000, month: 8, day: 16, timeIndex: 2, gender: "女" }));
  });
  document.getElementById("zw-sample-2").addEventListener("click", function () {
    document.getElementById("zw-year").value = 1984;
    document.getElementById("zw-month").value = 2;
    document.getElementById("zw-day").value = 15;
    document.getElementById("zw-time").value = "6";
    document.getElementById("zw-gender").value = "男";
    render(ZiweiCore.chart({ year: 1984, month: 2, day: 15, timeIndex: 6, gender: "男" }));
  });
})();
