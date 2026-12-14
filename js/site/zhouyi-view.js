/* 周易起卦。爻由使用者手填或记下铜钱，不用随机数。经文来自站内《周易》。 */
(function () {
  var form = document.getElementById("zhouyi-form");
  var out = document.getElementById("zhouyi-report");
  if (!form || !out) return;
  var LABELS = ["初爻", "二爻", "三爻", "四爻", "五爻", "上爻"];

  function esc(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function setTodayStem() {
    if (typeof Solar !== "function" && (typeof Solar !== "object" || !Solar.fromYmdHms)) return;
    try {
      var fmt = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Shanghai", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
      var bag = {};
      fmt.formatToParts(new Date()).forEach(function (part) { if (part.type !== "literal") bag[part.type] = part.value; });
      var gan = Solar.fromYmdHms(+bag.year, +bag.month, +bag.day, +bag.hour, +bag.minute, 0).getLunar().getEightChar().getDayGan();
      var select = document.getElementById("day-stem");
      if (select.querySelector('option[value="' + gan + '"]')) select.value = gan;
    } catch (error) { /* 日干留空时仍可起卦，只是不排六神 */ }
  }
  /* 日干不预填当天，避免没选择也排出六神。 */

  function syncMethod() {
    var manual = document.getElementById("method").value === "manual";
    document.getElementById("manual-lines").hidden = !manual;
    document.getElementById("coin-lines").hidden = manual;
  }
  document.getElementById("method").addEventListener("change", syncMethod);
  syncMethod();

  function typesFromCoins() {
    var types = [];
    for (var i = 0; i < 6; i++) {
      var backs = [];
      var nodes = form.querySelectorAll('[data-coin="' + i + '"]');
      if (nodes.length !== 3) return null;
      for (var n = 0; n < nodes.length; n++) {
        if (nodes[n].value !== "back" && nodes[n].value !== "face") return null;
        backs.push(nodes[n].value === "back");
      }
      types.push(Liuyao.fromCoins(backs));
    }
    return types;
  }

  function typesFromManual() {
    var types = [];
    for (var i = 0; i < 6; i++) types.push(document.getElementById("line-" + i).value);
    return types;
  }

  function yaoDraw(row) {
    var bars = row.yang ? '<i></i>' : "<i></i><i></i>";
    return '<div class="yao-row"><span>' + esc(row.label) + (row.moving ? " 动" : "") + '</span><span class="yao' + (row.yang ? "" : " is-yin") + '">' + bars + "</span><span>" + esc(row.type + " " + row.najia + " " + row.liuqin + (row.liushen ? " " + row.liushen : "") + (row.role ? " " + row.role : "")) + "</span></div>";
  }

  var sample = document.getElementById("zhouyi-sample");
  if (sample) sample.addEventListener("click", function () {
    document.getElementById("question").value = "此事可成吗";
    document.getElementById("method").value = "manual";
    syncMethod();
    for (var i = 0; i < 6; i++) document.getElementById("line-" + i).value = "老阳";
    form.dataset.confirmed = "1";
    form.requestSubmit();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var question = document.getElementById("question").value.replace(/\s+/g, " ").trim();
    var types = document.getElementById("method").value === "manual" ? typesFromManual() : typesFromCoins();
    if (!types) {
      out.innerHTML = '<p class="warn">请把六爻的铜钱结果记全。</p>';
      return;
    }
    var q = new URLSearchParams();
    q.set("lines", types.join(","));
    q.set("stem", document.getElementById("day-stem").value || "");
    q.set("ask", question);
    location.href = "report/?" + q.toString();
    return;
    var stem = document.getElementById("day-stem").value;
    var cast;
    try {
      cast = Liuyao.cast(types, stem || undefined);
    } catch (error) {
      out.innerHTML = '<p class="warn">' + esc(error.message) + "</p>";
      return;
    }
    if (!cast.ben || !cast.ben.guaci) {
      out.innerHTML = '<p class="warn">这组爻对不上站内的六十四卦。</p>';
      return;
    }
    var movingTexts = cast.rows.filter(function (row) { return row.moving; }).map(function (row) {
      var yao = cast.ben.yaos[row.index];
      return "<p>" + esc(yao.text) + "</p>";
    }).join("");
    var rows = cast.rows.slice().reverse().map(yaoDraw).join("");
    out.innerHTML = '<h2 class="report-title" tabindex="-1">卦象</h2>'
      + (question ? "<p>所问：" + esc(question) + "</p><p class=\"basis\">这句话不参与起卦。</p>" : "")
      + "<p>本卦 " + esc(cast.ben.name) + " · 变卦 " + esc(cast.bian.name) + " · " + esc(cast.palace + cast.palaceElement) + "宫</p>"
      + "<p>动爻：" + esc(cast.moving.length ? cast.moving.join("、") : "无") + "</p>"
      + '<div class="yao-list">' + rows + "</div>"
      + "<h3>卦辞</h3><p>" + esc(cast.ben.guaci) + "</p>"
      + (movingTexts ? "<h3>动爻爻辞</h3>" + movingTexts : "<p>没有动爻，变卦与本卦相同。</p>")
      + (cast.ben.name !== cast.bian.name ? "<h3>变卦卦辞</h3><p>" + esc(cast.bian.guaci) + "</p>" : "")
      + "<p class=\"basis\">卦象来自 Liuyao.cast。卦辞、爻辞用站内《周易》经文，出处是" + esc(ZHOUYI_SOURCE) + "。六神按日干" + esc(stem || "未选") + "。</p>"
      + '<p class="no-print"><button class="reopen" type="button">重新填写</button></p>'
      + "<p class=\"disclaimer\">结果属传统文化解释体系，非科学预测。</p>";
    var tool = out.closest(".tool");
    if (tool) tool.classList.add("has-result");
  });
})();
