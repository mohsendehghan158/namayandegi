/* Interaction layer for the static preview.
   The exported HTML already contains every screen fully rendered; this only
   restores the behaviour React would have hydrated: routing between the
   embedded sections, tabs, theme, the command palette and the notification
   bell. Kept deliberately small — it is a preview, not a second app. */
(function () {
  "use strict";

  var D = window.__DEMO__;
  var sections = Array.prototype.slice.call(document.querySelectorAll(".rt"));
  var byRoute = {};
  sections.forEach(function (s) { byRoute[s.dataset.route] = s; });

  /* ---------------- routing ---------------- */

  function currentApp() {
    return location.hash.indexOf("/admin") === 1 ? "admin" : "portal";
  }

  function show(route) {
    var target = byRoute[route] || byRoute["/portal"];
    sections.forEach(function (s) { s.hidden = s !== target; });
    document.getElementById("demo-route").textContent = target.dataset.route;
    document.title = target.dataset.title || "پیش‌نمایش سامانه نمایندگان";
    markActiveNav(target);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  // The sidebar's active state was baked in at export time for whichever
  // route the section belongs to, so it is already correct. Nothing to do
  // beyond making sure links inside the visible section are intercepted.
  function markActiveNav() {}

  function routeFromHash() {
    var h = location.hash.replace(/^#/, "");
    return h || "/portal";
  }

  window.addEventListener("hashchange", function () { show(routeFromHash()); });

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) !== "/") return;
    e.preventDefault();
    if (byRoute[href]) {
      location.hash = href;
    } else {
      toast("این صفحه در پیش‌نمایش موجود نیست: " + href);
    }
  });

  function toast(text) {
    var t = document.createElement("div");
    t.textContent = text;
    t.style.cssText =
      "position:fixed;inset-inline-start:50%;transform:translateX(50%);bottom:24px;z-index:90;" +
      "background:var(--invert);color:var(--invert-fg);padding:8px 16px;border-radius:6px;" +
      "font-size:12.5px;font-family:Vazirmatn,sans-serif";
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }

  /* ---------------- tabs ---------------- */

  document.addEventListener("click", function (e) {
    var tab = e.target.closest && e.target.closest('[role="tab"]');
    if (!tab) return;
    var list = tab.closest('[role="tablist"]');
    var wrap = list.parentElement;
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var panels = Array.prototype.slice.call(
      wrap.querySelectorAll('[role="tabpanel"]')
    );
    var i = tabs.indexOf(tab);

    tabs.forEach(function (t, j) {
      t.setAttribute("aria-selected", String(j === i));
      t.tabIndex = j === i ? 0 : -1;
      t.classList.toggle("border-ink", j === i);
      t.classList.toggle("text-ink", j === i);
      t.classList.toggle("border-transparent", j !== i);
      t.classList.toggle("text-ink3", j !== i);
    });
    panels.forEach(function (p, j) { p.hidden = j !== i; });
  });

  /* ---------------- theme ---------------- */

  function applyTheme(next) {
    var root = document.documentElement;
    if (next === "system") delete root.dataset.theme;
    else root.dataset.theme = next;
    try {
      if (next === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", next);
    } catch { /* storage may be unavailable */ }
    syncThemeButtons(next);
  }

  function syncThemeButtons(active) {
    document.querySelectorAll('[role="radiogroup"][aria-label="انتخاب پوسته"]')
      .forEach(function (group) {
        var map = { "روشن": "light", "تیره": "dark", "هماهنگ با سیستم": "system" };
        group.querySelectorAll('[role="radio"]').forEach(function (b) {
          var value = map[b.getAttribute("aria-label")];
          var on = value === active;
          b.setAttribute("aria-checked", String(on));
          b.classList.toggle("bg-invert", on);
          b.classList.toggle("text-invert-fg", on);
          b.classList.toggle("text-ink3", !on);
        });
      });
  }

  document.addEventListener("click", function (e) {
    var radio = e.target.closest && e.target.closest('[role="radio"]');
    if (!radio || !radio.closest('[aria-label="انتخاب پوسته"]')) return;
    var map = { "روشن": "light", "تیره": "dark", "هماهنگ با سیستم": "system" };
    applyTheme(map[radio.getAttribute("aria-label")] || "system");
  });

  /* ---------------- notification bell ---------------- */

  var openDropdown = null;

  function closeDropdown() {
    if (openDropdown) { openDropdown.remove(); openDropdown = null; }
  }

  var toneDot = { ok: "bg-ok", warn: "bg-warn", stop: "bg-stop", default: "bg-ink4" };

  document.addEventListener("click", function (e) {
    var bell = e.target.closest && e.target.closest('button[aria-label*="اعلان"]');
    if (!bell) {
      if (openDropdown && !e.target.closest("#demo-bell-menu")) closeDropdown();
      return;
    }
    e.stopPropagation();
    if (openDropdown) { closeDropdown(); return; }

    var items = D.inbox[currentApp()];
    var menu = document.createElement("div");
    menu.id = "demo-bell-menu";
    menu.className =
      "absolute end-0 top-9 z-40 flex max-h-[70vh] w-[330px] flex-col overflow-hidden " +
      "rounded-lg border border-line bg-frame shadow-xl";
    menu.innerHTML =
      '<div class="flex items-center justify-between border-b border-line2 px-3.5 py-2.5">' +
      '<span class="text-[12.5px] font-semibold text-ink">اعلان‌ها</span></div>' +
      '<ul class="m-0 flex-1 list-none divide-y divide-line2 overflow-y-auto p-0">' +
      items.map(function (n) {
        return (
          '<li><a href="' + n.href + '" class="flex gap-2.5 px-3.5 py-2.5 hover:bg-sub">' +
          '<span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ' +
          (n.read ? "bg-transparent" : toneDot[n.tone]) + '"></span>' +
          '<span class="flex min-w-0 flex-col gap-0.5">' +
          '<span class="text-[12.5px] leading-snug ' +
          (n.read ? "text-ink2" : "font-medium text-ink") + '">' + n.title + "</span>" +
          '<span class="text-[11px] text-ink3">' + n.detail + "</span>" +
          '<span class="text-[10px] text-ink4">' + n.at + "</span>" +
          "</span></a></li>"
        );
      }).join("") +
      "</ul>";

    bell.parentElement.appendChild(menu);
    openDropdown = menu;
  });

  /* ---------------- command palette ---------------- */

  var FOLD = { "ي": "ی", "ك": "ک", "٤": "۴", "٥": "۵", "٦": "۶", "ۀ": "ه", "ة": "ه", "ؤ": "و", "إ": "ا", "أ": "ا", "آ": "ا" };
  function normalize(v) {
    return String(v).replace(/[يك٤٥٦ۀةؤإأآ]/g, function (c) { return FOLD[c] || c; })
      .replace(/‌/g, " ").toLowerCase().trim();
  }

  function search(list, q) {
    var n = normalize(q);
    if (!n) return list.slice(0, 8);
    return list
      .map(function (e) {
        var hay = normalize(e.title + " " + e.subtitle + " " + (e.keywords || ""));
        var at = hay.indexOf(n);
        if (at === -1) return null;
        return { e: e, score: normalize(e.title).indexOf(n) === 0 ? 0 : at + 1 };
      })
      .filter(Boolean)
      .sort(function (a, b) { return a.score - b.score; })
      .slice(0, 12)
      .map(function (r) { return r.e; });
  }

  var palette = null;
  var active = 0;

  function closePalette() {
    if (palette) { palette.remove(); palette = null; }
  }

  function renderResults(input, list) {
    var results = search(D.search[currentApp()], input.value);
    active = Math.min(active, Math.max(results.length - 1, 0));
    var lastGroup = "";
    list.innerHTML = results.length === 0
      ? '<li class="px-3 py-6 text-center text-[12.5px] text-ink4">چیزی پیدا نشد.</li>'
      : results.map(function (r, i) {
          var head = r.group !== lastGroup
            ? '<div class="px-3 pt-2.5 pb-1 font-mono text-[9.5px] tracking-wider text-ink4 uppercase">' + r.group + "</div>"
            : "";
          lastGroup = r.group;
          return (
            "<li>" + head +
            '<button type="button" data-i="' + i + '" data-href="' + r.href + '" ' +
            'class="flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-md px-3 py-2 text-start ' +
            (i === active ? "bg-sub2" : "hover:bg-sub") + '">' +
            '<span class="text-[13px] text-ink">' + r.title + "</span>" +
            '<span class="text-[11px] text-ink3">' + r.subtitle + "</span>" +
            "</button></li>"
          );
        }).join("");
    return results;
  }

  function openPalette() {
    if (palette) return;
    active = 0;
    var overlay = document.createElement("div");
    overlay.className =
      "fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[12vh]";
    overlay.innerHTML =
      '<div role="dialog" aria-modal="true" aria-label="جستجوی سریع" ' +
      'class="flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-line bg-frame shadow-2xl">' +
      '<input class="border-b border-line2 bg-transparent px-4 py-3.5 text-sm text-ink outline-none placeholder:text-ink4" ' +
      'placeholder="جستجوی صفحه، سفارش، نماینده، کالا…" aria-label="عبارت جستجو">' +
      '<ul class="m-0 flex-1 list-none overflow-y-auto p-1.5"></ul>' +
      '<div class="flex items-center gap-3 border-t border-line2 px-3.5 py-2 text-[10.5px] text-ink4">' +
      "<span><kbd class='font-mono'>↑↓</kbd> جابه‌جایی</span>" +
      "<span><kbd class='font-mono'>Enter</kbd> باز کردن</span>" +
      "<span><kbd class='font-mono'>Esc</kbd> بستن</span></div></div>";

    document.body.appendChild(overlay);
    palette = overlay;

    var input = overlay.querySelector("input");
    var list = overlay.querySelector("ul");
    var results = renderResults(input, list);

    input.focus();

    input.addEventListener("input", function () {
      active = 0;
      results = renderResults(input, list);
    });

    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) { closePalette(); return; }
      var btn = e.target.closest("button[data-href]");
      if (btn) {
        var href = btn.dataset.href;
        closePalette();
        if (byRoute[href]) location.hash = href;
        else toast("این صفحه در پیش‌نمایش موجود نیست: " + href);
      }
    });

    overlay.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); closePalette(); return; }
      if (!results.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault(); active = (active + 1) % results.length;
        results = renderResults(input, list);
      } else if (e.key === "ArrowUp") {
        e.preventDefault(); active = (active - 1 + results.length) % results.length;
        results = renderResults(input, list);
      } else if (e.key === "Enter") {
        e.preventDefault();
        var href = results[active].href;
        closePalette();
        if (byRoute[href]) location.hash = href;
        else toast("این صفحه در پیش‌نمایش موجود نیست: " + href);
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === "k") {
      e.preventDefault();
      openPalette();
    }
  });

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest && e.target.closest("button");
    if (trigger && trigger.querySelector && trigger.querySelector("kbd")) {
      openPalette();
    }
  });

  /* ---------------- boot ---------------- */

  try {
    var stored = localStorage.getItem("theme");
    if (stored === "dark" || stored === "light") {
      document.documentElement.dataset.theme = stored;
    }
    syncThemeButtons(stored === "dark" || stored === "light" ? stored : "system");
  } catch {
    syncThemeButtons("system");
  }

  show(routeFromHash());
})();
