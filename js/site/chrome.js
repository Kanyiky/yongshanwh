/* 顶栏滚动和重新填写。尊重减少动态。 */
(function () {
  var bar = document.querySelector(".moon-nav, .topbar, .sidebar");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (bar) {
    var onScroll = function () {
      bar.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  document.addEventListener("click", function (event) {
    var button = event.target.closest ? event.target.closest(".reopen") : null;
    if (!button) return;
    var tool = button.closest(".tool");
    if (!tool) return;
    tool.classList.remove("has-result");
    var report = tool.querySelector(".report");
    if (report) report.innerHTML = "";
    var form = tool.querySelector("form");
    if (form) form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });
})();
