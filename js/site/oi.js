/* 手机菜单。不参与计算。 */
(function () {
  var nav = document.querySelector(".oi-links");
  var btn = document.querySelector(".oi-menu");
  if (!nav || !btn) return;
  btn.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    btn.textContent = open ? "关闭" : "菜单";
  });
})();
