/* 侧栏当前项的竖线。浏览器若支持跨页过渡，由 CSS 接手；否则点击后淡出再打开。 */
(function () {
  var nav = document.querySelector(".sidebar .nav");
  if (!nav) return;
  var items = Array.prototype.slice.call(nav.querySelectorAll("a.nav-item"));
  if (!items.length) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var crossDoc = !reduce && (typeof window.PageRevealEvent === "function" || typeof window.PageSwapEvent === "function");

  var rail = nav.querySelector(".nav-rail");
  if (!rail) {
    rail = document.createElement("span");
    rail.className = "nav-rail";
    rail.setAttribute("aria-hidden", "true");
    nav.insertBefore(rail, nav.firstChild);
  }
  nav.classList.add("has-rail");
  document.documentElement.classList.add("nav-page");

  function activeIndex() {
    for (var i = 0; i < items.length; i++) {
      if (items[i].classList.contains("active")) return i;
    }
    return 0;
  }

  function place(index) {
    var item = items[index];
    if (!item) return;
    var narrow = window.matchMedia("(max-width: 768px)").matches;
    var width = item.offsetWidth;
    if (narrow || !width) {
      rail.style.width = "0px";
      rail.style.height = "0px";
      return;
    }
    var inset = Math.min(16, Math.round(width * 0.16));
    rail.style.height = "1px";
    rail.style.width = Math.max(18, width - inset * 2) + "px";
    rail.style.transform = "translate(" + (item.offsetLeft + inset) + "px, " + (item.offsetTop + item.offsetHeight - 1) + "px)";
  }

  var here = activeIndex();
  var stored = null;
  try { stored = sessionStorage.getItem("ys-nav-from"); } catch (e) {}
  try { sessionStorage.removeItem("ys-nav-from"); } catch (e2) {}
  var fromIndex = stored === null ? here : parseInt(stored, 10);
  if (isNaN(fromIndex) || fromIndex < 0 || fromIndex >= items.length) fromIndex = here;

  var pageMotion = null;
  try { pageMotion = sessionStorage.getItem("ys-page-motion"); } catch (eMotion) {}
  try { sessionStorage.removeItem("ys-page-motion"); } catch (eMotionClear) {}

  if (!crossDoc && !reduce && stored !== null && fromIndex !== here) {
    place(fromIndex);
    rail.getBoundingClientRect();
    document.documentElement.classList.add("nav-fallback");
    document.documentElement.classList.add("nav-enter");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { place(here); });
    });
  } else {
    place(here);
    if (!crossDoc && !reduce && (stored !== null || pageMotion)) document.documentElement.classList.add("nav-enter");
  }

  window.addEventListener("resize", function () {
    rail.style.transition = "none";
    place(activeIndex());
    rail.getBoundingClientRect();
    rail.style.transition = "";
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      rail.style.transition = "none";
      place(activeIndex());
      rail.getBoundingClientRect();
      rail.style.transition = "";
    });
  }

  window.addEventListener("pageshow", function () {
    document.documentElement.classList.remove("nav-leave");
  });

  function samePath(url) {
    var path = function (value) { return value.replace(/\/index\.html$/, "/"); };
    return path(url.pathname) === path(location.pathname) && url.search === location.search;
  }

  function leave(href) {
    try { sessionStorage.setItem("ys-page-motion", "1"); } catch (e) {}
    if (crossDoc || reduce) return;
    document.documentElement.classList.add("nav-fallback");
    document.documentElement.classList.remove("nav-enter");
    document.documentElement.classList.add("nav-leave");
    window.setTimeout(function () { location.href = href; }, 320);
  }

  document.addEventListener("click", function (event) {
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    var link = event.target.closest("a");
    if (!link || link.target && link.target !== "_self") return;
    if (link.hasAttribute("download")) return;
    var url;
    try { url = new URL(link.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (samePath(url)) return;

    var inNav = link.classList.contains("nav-item") && nav.contains(link);
    var inPage = link.closest("main");
    if (!inNav && !inPage) return;

    if (inNav) {
      try { sessionStorage.setItem("ys-nav-from", String(activeIndex())); } catch (e) {}
      if (!crossDoc && !reduce) {
        var dest = items.indexOf(link);
        if (dest >= 0) place(dest);
      }
    }

    if (crossDoc || reduce) return;
    event.preventDefault();
    leave(link.href);
  });

  document.addEventListener("input", function (event) {
    if (reduce) return;
    var input = event.target;
    if (!input || input.id !== "searchInput") return;
    requestAnimationFrame(function () {
      var list = document.getElementById("resourceList");
      if (!list) return;
      list.classList.remove("is-settling");
      void list.offsetWidth;
      list.classList.add("is-settling");
    });
  });
})();
