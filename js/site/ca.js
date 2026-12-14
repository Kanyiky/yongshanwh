/* 导航开合与滚动变色。不参与计算。 */
(function () {
  var bar = document.querySelector(".ca-nav");
  if (bar) {
    var onScroll = function () { bar.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  var btn = document.querySelector(".ca-menu");
  var links = document.querySelector(".ca-nav-links");
  if (!btn || !links) return;
  btn.addEventListener("click", function () {
    var open = links.classList.toggle("is-open");
    btn.classList.toggle("is-open", open);
    btn.textContent = open ? "关闭" : "菜单";
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
})();
