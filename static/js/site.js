(function () {
  var KEY = "theme";

  function systemDark() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function apply(theme) {
    var dark = theme === "dark" || (theme !== "light" && systemDark());
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.dataset.theme = theme;
  }

  document.querySelectorAll("[data-theme-value]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var theme = btn.getAttribute("data-theme-value");
      localStorage.setItem(KEY, theme);
      apply(theme);
    });
  });

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
    if ((localStorage.getItem(KEY) || "system") === "system") apply("system");
  });

  document.querySelectorAll("[data-sort-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var oldest = btn.getAttribute("data-order") !== "asc";
      var next = oldest ? "asc" : "desc";
      btn.setAttribute("data-order", next);
      btn.classList.toggle("is-active", next === "asc");
      btn.title = next === "asc" ? "View newest" : "View oldest";
      document.querySelectorAll("[data-sortable]").forEach(function (list) {
        Array.prototype.slice.call(list.children).reverse().forEach(function (item) {
          list.appendChild(item);
        });
      });
    });
  });

  var dialog = document.getElementById("search-dialog");
  var input = document.getElementById("search-input");
  var results = document.getElementById("search-results");
  var indexNode = document.getElementById("photo-index");
  var index = [];
  if (indexNode) {
    try { index = JSON.parse(indexNode.textContent || "[]"); } catch (err) { index = []; }
  }
  var active = 0;

  function openSearch() {
    if (!dialog) return;
    dialog.hidden = false;
    render("");
    if (input) {
      input.value = "";
      input.focus();
    }
  }

  function closeSearch() {
    if (dialog) dialog.hidden = true;
  }

  function matches(item, query) {
    if (!query) return true;
    return (item.title + " " + (item.kind || "")).toLowerCase().indexOf(query) !== -1;
  }

  function render(query) {
    if (!results) return;
    var q = query.trim().toLowerCase();
    var items = index.filter(function (item) { return matches(item, q); }).slice(0, 12);
    active = 0;
    if (!items.length) {
      results.innerHTML = '<div class="search-empty">No results found</div>';
      return;
    }
    results.innerHTML = items.map(function (item, i) {
      return '<a href="' + item.url + '" class="' + (i === 0 ? "is-active" : "") + '">' +
        escapeHtml(item.title) + "<small>" + escapeHtml(item.kind || "") + "</small></a>";
    }).join("");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function move(delta) {
    var links = results ? results.querySelectorAll("a") : [];
    if (!links.length) return;
    links[active].classList.remove("is-active");
    active = (active + delta + links.length) % links.length;
    links[active].classList.add("is-active");
    links[active].scrollIntoView({ block: "nearest" });
  }

  document.querySelectorAll("[data-search-open]").forEach(function (btn) {
    btn.addEventListener("click", openSearch);
  });

  if (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closeSearch();
    });
  }

  if (input) {
    input.addEventListener("input", function () { render(input.value); });
    input.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "Enter") {
        var link = results && results.querySelectorAll("a")[active];
        if (link) window.location.href = link.href;
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    var tag = (event.target && event.target.tagName || "").toLowerCase();
    var typing = tag === "input" || tag === "textarea";
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (dialog && !dialog.hidden) closeSearch();
      else openSearch();
      return;
    }
    if (event.key === "Escape") {
      closeSearch();
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey || typing) return;
    var key = event.key.toLowerCase();
    if (key === "g" || key === "f") {
      var link = document.querySelector('[data-nav="' + (key === "g" ? "grid" : "full") + '"]');
      if (link) window.location.href = link.href;
    } else if (key === "arrowleft" || key === "arrowright") {
      var nav = document.querySelector('[data-nav="' + (key === "arrowleft" ? "prev" : "next") + '"]');
      if (nav) window.location.href = nav.href;
    }
  });

  var pathSlot = document.querySelector("[data-path]");
  if (pathSlot) pathSlot.textContent = window.location.pathname;
})();
