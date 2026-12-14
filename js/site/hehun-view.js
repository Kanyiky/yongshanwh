/* 个人感情用一张八字的配偶星。合婚比较两张已经排出的盘。 */
(function () {
  var modeOne = document.getElementById("mode-one");
  var modeTwo = document.getElementById("mode-two");
  var heBlock = document.getElementById("hehun-block");
  if (modeOne && modeTwo && heBlock) {
    var loveFormEl = document.getElementById("love-form");
    modeOne.addEventListener("click", function () {
      modeOne.classList.add("is-on");
      modeTwo.classList.remove("is-on");
      heBlock.hidden = true;
      if (loveFormEl) loveFormEl.hidden = false;
    });
    modeTwo.addEventListener("click", function () {
      modeTwo.classList.add("is-on");
      modeOne.classList.remove("is-on");
      heBlock.hidden = false;
      if (loveFormEl) loveFormEl.hidden = true;
    });
  }

  var loveForm = document.getElementById("love-form");
  var loveOut = document.getElementById("love-report");
  var heForm = document.getElementById("hehun-form");
  var heOut = document.getElementById("hehun-report");

  function esc(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  if (loveForm && loveOut) {
    BirthForm.bind(loveForm);
    loveForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var input = BirthForm.read(loveForm);
      var result = BaziCore.chart(input);
      if (result.ok && window.BirthStore) BirthStore.save(input);
      var q = new URLSearchParams();
      q.set("mode", "love");
      q.set("gender", input.gender || "");
      q.set("cal", input.calendar || "solar");
      q.set("y", input.year || "");
      q.set("m", input.month || "");
      q.set("d", input.day || "");
      q.set("h", input.hour || "");
      q.set("min", input.minute || "");
      if (input.hourUnknown) q.set("hu", "1");
      if (input.sect === 1) q.set("sect", "1");
      location.href = "../bazi/report/?" + q.toString();
    });
  }

  function list(title, lines) {
    var body = lines.length ? lines.map(function (line) { return "<li>" + esc(line) + "</li>"; }).join("") : "<li>无</li>";
    return '<div class="rel-block"><h3>' + title + "</h3><ul>" + body + "</ul></div>";
  }

  if (heForm && heOut) {
    heForm.querySelectorAll(".birth-form").forEach(function (root) { BirthForm.bind(root); });
    heForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var chartA = BaziCore.chart(BirthForm.read(heForm.querySelector("#person-a")));
      var chartB = BaziCore.chart(BirthForm.read(heForm.querySelector("#person-b")));
      var result = Hehun.relate(chartA, chartB);
      if (!result.ok) {
        heOut.innerHTML = '<p class="warn">' + esc(result.error) + "</p>";
        return;
      }
      var html = '<h2 class="report-title" tabindex="-1">两人合婚</h2><p>不根据生肖相同或不同判断是否适合。下面只列五行关系和干支合冲刑害。</p>';
      if (result.hourUnknownA || result.hourUnknownB) html += '<p class="warn">有一方时辰未知，时柱不参与比较。</p>';
      result.pairs.forEach(function (pair, index) {
        html += '<div class="pair-head"><h3>' + esc(pair.label) + "</h3><p>甲方 " + esc(pair.pillarsA.join(" ")) + "</p><p>乙方 " + esc(pair.pillarsB.join(" ")) + "</p></div>";
        html += '<div class="rel-block"><h3>五行</h3><p>' + esc(pair.element.text) + '</p><p class="basis">依据：' + esc(pair.element.basis) + "</p></div>";
        html += list("天干合", pair.stemHe);
        html += list("天干冲", pair.stemChong);
        html += list("地支六合", pair.branchHe);
        html += list("地支三合", pair.sanhe);
        html += list("地支冲", pair.branchChong);
        html += list("地支刑", pair.branchXing);
        html += list("地支害", pair.branchHai);
      });
      html += '<p class="no-print"><button class="reopen" type="button">重新填写</button></p>';
      html += "<p class=\"disclaimer\">结果属传统文化解释体系，非科学预测。</p>";
      html += '<div class="report-actions no-print"><button class="act" type="button" id="copy-hehun">复制结果</button></div><p class="basis" id="copy-hehun-status"></p>';
      heOut.innerHTML = html;
      document.body.classList.add("is-report");
      var tool = heOut.closest(".tool");
      if (tool) tool.classList.add("has-result");
      document.getElementById("copy-hehun").addEventListener("click", function () {
        var text = Hehun.plain(result);
        var done = function () { document.getElementById("copy-hehun-status").textContent = "已复制到剪贴板。"; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { done(); });
        else done();
      });
    });

    var sample = document.getElementById("hehun-sample");
    if (sample) sample.addEventListener("click", function () {
      fill(heForm.querySelector("#person-a"), { gender: "male", year: 2005, month: 12, day: 23, hour: 8, minute: 37 });
      fill(heForm.querySelector("#person-b"), { gender: "female", year: 1981, month: 1, day: 29, hour: 23, minute: 37 });
      heForm.dataset.confirmed = "1";
      if (heForm.requestSubmit) heForm.requestSubmit();
      else heForm.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    });
  }

  function fill(root, data) {
    root.querySelector('[data-field="gender"]').value = data.gender;
    root.querySelector('[data-field="cal"]').value = "solar";
    root.querySelector('[data-field="year"]').value = data.year;
    root.querySelector('[data-field="month"]').value = data.month;
    root.querySelector('[data-field="day"]').value = data.day;
    root.querySelector('[data-field="hour"]').value = data.hour;
    root.querySelector('[data-field="minute"]').value = data.minute;
    root.querySelector('[data-field="hour-unknown"]').checked = false;
    root.querySelector('[data-field="true-sun"]').checked = false;
    root.querySelector('[data-field="sect"]').checked = false;
    BirthForm.sync(root);
  }
})();
