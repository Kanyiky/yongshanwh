/* 观星演命：渲染入口、滚动位置保留、占位页回填。不参与测算。 */
(function () {
  var SCROLL_KEY = "ys-oc-scroll";
  var arts = window.OC_ARTS || [];
  var icons = window.OC_ICONS || {};

  function artBySlug(slug) {
    for (var i = 0; i < arts.length; i += 1) {
      if (arts[i].slug === slug) return arts[i];
    }
    return null;
  }

  function saveScroll() {
    try {
      sessionStorage.setItem(SCROLL_KEY, String(window.scrollY || window.pageYOffset || 0));
    } catch (err) {}
  }

  function restoreScroll() {
    var raw;
    try {
      raw = sessionStorage.getItem(SCROLL_KEY);
    } catch (err) {
      return;
    }
    if (raw === null) return;
    var y = parseInt(raw, 10);
    if (!isFinite(y) || y < 0) return;
    window.scrollTo(0, y);
  }

  function renderGrid() {
    var grid = document.getElementById("oc-grid");
    if (!grid) return;
    var cards = grid.querySelectorAll("a.oc-card");
    if (!cards.length) {
      arts.forEach(function (art) {
        var link = document.createElement("a");
        link.className = "oc-card";
        link.href = art.slug + "/";
        link.setAttribute("data-art", art.id);
        link.innerHTML =
          '<span class="oc-card-icon"></span>' +
          '<strong class="oc-card-name"></strong>' +
          '<span class="oc-card-desc"></span>';
        grid.appendChild(link);
      });
      cards = grid.querySelectorAll("a.oc-card");
    }
    arts.forEach(function (art, index) {
      var link = cards[index];
      if (!link) return;
      link.href = art.slug + "/";
      link.setAttribute("data-art", art.id);
      var icon = link.querySelector(".oc-card-icon");
      var name = link.querySelector(".oc-card-name");
      var desc = link.querySelector(".oc-card-desc");
      if (icon) icon.innerHTML = icons[art.iconKey] || "";
      if (name) name.textContent = art.name;
      if (desc) desc.textContent = art.description;
    });
  }

  function fillPending() {
    var slug = document.body.getAttribute("data-art");
    if (!slug) return;
    var art = artBySlug(slug);
    var nameEl = document.querySelector("[data-oc-name]");
    var descEl = document.querySelector("[data-oc-desc]");
    var iconEl = document.querySelector("[data-oc-icon]");
    if (!art) return;
    if (nameEl) nameEl.textContent = art.name;
    if (descEl) descEl.textContent = art.description;
    if (iconEl) iconEl.innerHTML = icons[art.iconKey] || "";
    document.title = art.name + "_观星演命_庸善文化";
  }

  function bindBack() {
    var back = document.querySelector(".oc-back");
    if (!back) return;
    back.addEventListener("click", function (event) {
      var ref = document.referrer || "";
      var fromHub = /\/cesuan\/?(?:index\.html)?(?:[?#].*)?$/.test(ref);
      if (fromHub && window.history.length > 1) {
        event.preventDefault();
        window.history.back();
      }
    });
  }

  if (document.body.classList.contains("oc-hub")) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    renderGrid();
    restoreScroll();
    window.addEventListener("pageshow", restoreScroll);
    window.addEventListener("load", restoreScroll);
    window.addEventListener("pagehide", saveScroll);
    document.addEventListener(
      "click",
      function (event) {
        var card = event.target.closest && event.target.closest("a.oc-card");
        if (card) saveScroll();
      },
      true
    );
  }

  fillPending();
  bindBack();
})();
