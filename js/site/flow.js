/* 填写、确认、立刻计算。不插入虚假等待。 */
(function () {
  function labelOf(node) {
    var field = node.closest(".field, .check");
    if (!field) return "";
    var text = field.childNodes[0] && field.childNodes[0].textContent ? field.childNodes[0].textContent.trim() : "";
    if (!text) text = (field.textContent || "").replace(node.value || "", "").trim();
    return text.replace(/\s+/g, "");
  }

  function valueOf(node) {
    if (node.type === "checkbox") return node.checked ? "是" : "否";
    if (node.tagName === "SELECT") {
      var opt = node.options[node.selectedIndex];
      return opt ? opt.text : "";
    }
    return node.value;
  }

  function summary(form) {
    var rows = [];
    form.querySelectorAll("[data-step] input, [data-step] select, [data-step] textarea").forEach(function (node) {
      if (node.type === "hidden") return;
      var cover = node.closest("[hidden]");
      if (cover && !cover.hasAttribute("data-step")) return;
      var name = labelOf(node);
      if (!name) return;
      rows.push("<li><span>" + name + "</span><b>" + valueOf(node).replace(/</g, "") + "</b></li>");
    });
    return rows.join("");
  }

  document.querySelectorAll("form[data-wizard]").forEach(function (form) {
    var steps = form.querySelectorAll("[data-step]");
    if (!steps.length) return;
    var index = 0;
    var sheet = form.hasAttribute("data-sheet");
    var bar = document.createElement("div");
    bar.className = "wizard-bar no-print";
    bar.innerHTML = sheet
      ? '<button class="act" type="button" data-next>核对这份档案</button>'
      : '<button class="act" type="button" data-back>返回</button><button class="act" type="button" data-next>继续</button>';
    form.appendChild(bar);
    var confirm = document.createElement("div");
    confirm.className = "confirm-card no-print";
    confirm.hidden = true;
    form.insertAdjacentElement("afterend", confirm);

    function paint() {
      steps.forEach(function (step, i) { step.hidden = sheet ? false : i !== index; });
      confirm.hidden = true;
      bar.hidden = false;
      var back = bar.querySelector("[data-back]");
      if (back) back.hidden = index === 0;
      var meter = form.parentElement.querySelector(".steps");
      if (meter) {
        meter.querySelectorAll("span").forEach(function (item, i) {
          item.classList.toggle("is-on", i === index);
        });
      }
    }

    function fieldsIn(step) {
      return step.querySelectorAll("input, select, textarea");
    }

    bar.querySelector("[data-next]").addEventListener("click", function () {
      var ok = true;
      fieldsIn(steps[index]).forEach(function (node) {
        if (node.disabled) return;
        if (!node.checkValidity()) { node.reportValidity(); ok = false; }
      });
      if (!ok) return;
      if (!sheet && index < steps.length - 1) {
        index += 1;
        paint();
        return;
      }
      if (sheet) {
        var allOk = true;
        steps.forEach(function (step) {
          fieldsIn(step).forEach(function (node) {
            if (node.disabled) return;
            var cover = node.closest("[hidden]");
            if (cover && !cover.hasAttribute("data-step")) return;
            if (!node.checkValidity()) { node.reportValidity(); allOk = false; }
          });
        });
        if (!allOk) return;
      }
      confirm.innerHTML = '<div class="ledger"><p>请核对。确认后才计算，没有额外的等待。</p><ul>' + summary(form) + '</ul><button class="act" type="button" data-edit>返回修改</button><button class="act" type="button" data-run>据此推演</button></div>';
      confirm.hidden = false;
      steps.forEach(function (step) { step.hidden = true; });
      bar.hidden = true;
      var meter = form.parentElement.querySelector(".steps");
      if (meter) meter.querySelectorAll("span").forEach(function (item, i) { item.classList.toggle("is-on", i === steps.length); });
      confirm.querySelector("[data-edit]").addEventListener("click", function () {
        index = steps.length - 1;
        paint();
      });
      confirm.querySelector("[data-run]").addEventListener("click", function () {
        form.dataset.confirmed = "1";
        if (form.requestSubmit) form.requestSubmit();
        else form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      });
    });

    var backBtn = bar.querySelector("[data-back]");
    if (backBtn) backBtn.addEventListener("click", function () {
      if (index > 0) index -= 1;
      paint();
    });

    form.addEventListener("submit", function (event) {
      if (form.dataset.confirmed === "1") {
        form.dataset.confirmed = "";
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);

    paint();
  });
})();
