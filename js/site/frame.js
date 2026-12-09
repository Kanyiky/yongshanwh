/* 索引开合，以及把下拉改成文字选择。不负责计算。 */
(function () {
  var index = document.getElementById("index");
  function setOpen(open) {
    if (!index) return;
    index.hidden = !open;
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

  document.querySelectorAll("select.as-choice").forEach(function (sel) {
    var row = document.createElement("span");
    row.className = "choices";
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
      });
      row.appendChild(button);
    });
    sel.classList.add("sr");
    sel.insertAdjacentElement("afterend", row);
  });
})();
