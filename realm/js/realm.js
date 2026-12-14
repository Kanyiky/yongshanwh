/* 菜单。时序仪交互在下一阶段补上。 */
(function () {
  var btn = document.querySelector(".rlm-menu");
  var drawer = document.getElementById("rlm-drawer");
  if (!btn || !drawer) return;
  function setOpen(open) {
    drawer.classList.toggle("is-open", open);
    btn.classList.toggle("is-open", open);
    btn.textContent = open ? "关闭" : "菜单";
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  btn.addEventListener("click", function () { setOpen(!drawer.classList.contains("is-open")); });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setOpen(false);
  });
})();
