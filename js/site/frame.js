/* 索引开合，以及把下拉改成文字选择。不负责计算。 */
(function () {
  var index = document.getElementById("index");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function setOpen(open) {
    if (!index) return;
    if (open) {
      index.hidden = false;
      if (reduce) index.classList.add("is-open");
      else requestAnimationFrame(function () { index.classList.add("is-open"); });
      return;
    }
    index.classList.remove("is-open");
    if (reduce) {
      index.hidden = true;
      return;
    }
    var done = function (event) {
      if (event.propertyName !== "transform") return;
      index.hidden = true;
      index.removeEventListener("transitionend", done);
    };
    index.addEventListener("transitionend", done);
  }
  document.querySelectorAll("[data-open-index]").forEach(function (button) {
    button.addEventListener("click", function () { setOpen(index.hidden); });
  });
  document.querySelectorAll("[data-close-index]").forEach(function (button) {
    button.addEventListener("click", function () { setOpen(false); });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setOpen(false);
  });
  var here = document.body.getAttribute("data-here");
  if (here) {
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === here) link.classList.add("is-here");
    });
  }

  function placePip(row) {
    var pip = row.querySelector(".pip");
    var on = row.querySelector(".choice.is-on");
    if (!pip) return;
    if (!on) { pip.style.opacity = "0"; return; }
    pip.style.opacity = "1";
    pip.style.width = on.offsetWidth + "px";
    pip.style.height = on.offsetHeight + "px";
    pip.style.transform = "translate(" + on.offsetLeft + "px," + on.offsetTop + "px)";
  }
  document.querySelectorAll("select.as-choice").forEach(function (sel) {
    var row = document.createElement("span");
    row.className = "choices";
    var pip = document.createElement("i");
    pip.className = "pip";
    pip.setAttribute("aria-hidden", "true");
    row.appendChild(pip);
    Array.prototype.forEach.call(sel.options, function (opt) {
      if (opt.value === "" && sel.required) return;
      var button = document.createElement("button");
      button.type = "button";
      button.className = "choice";
      button.textContent = opt.text;
      if (sel.value === opt.value && opt.value !== "") button.classList.add("is-on");
      button.addEventListener("click", function () {
        sel.value = opt.value;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        row.querySelectorAll(".choice").forEach(function (item) { item.classList.remove("is-on"); });
        button.classList.add("is-on");
        placePip(row);
      });
      row.appendChild(button);
    });
    sel.classList.add("sr");
    sel.insertAdjacentElement("afterend", row);
    placePip(row);
  });
  function placeAll() {
    document.querySelectorAll(".choices").forEach(placePip);
  }
  window.addEventListener("resize", placeAll);
  document.addEventListener("click", function () {
    requestAnimationFrame(function () { requestAnimationFrame(placeAll); });
  });
})();
