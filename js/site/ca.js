/* 导航开合与滚动变色。不参与计算。 */
(function () {
  document.querySelectorAll(".ca-course").forEach(function (course) {
    var links = course.querySelectorAll(".ca-toc a");
    var sections = course.querySelectorAll(".ca-prose section");
    if (!links.length || !sections.length) return;
    function show(id) {
      sections.forEach(function (section) {
        section.hidden = section.id !== id;
      });
      links.forEach(function (link) {
        var on = link.getAttribute("href") === "#" + id;
        if (on) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }
    show(sections[0].id);
    links.forEach(function (link) {
      link.addEventListener("click", function (event) {
        var id = (link.getAttribute("href") || "").replace("#", "");
        if (!course.querySelector("#" + id)) return;
        event.preventDefault();
        show(id);
      });
    });
  });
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
