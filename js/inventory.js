/* AUREX MOTORS — inventory page interactions.

   RULES:
   - No vehicle data lives in JavaScript. All vehicles come from the HTML
     (data-* attributes + text nodes) so Django templates can render them.
   - Categories are derived from the DOM. Adding a new card with a new
     data-category is enough — no JS list to maintain.
   - The category selector, advanced filters, search and sort all combine
     into a single predicate that runs against the existing cards. */
(function () {
  "use strict";

  var grid       = document.getElementById("vehGrid");
  var empty      = document.getElementById("invEmpty");
  var countEl    = document.getElementById("invResultsCount");
  var totalEls   = document.querySelectorAll("[data-inventory-total]");
  var chipsEl    = document.getElementById("invChips");
  var form       = document.getElementById("invFiltersForm");
  var search     = document.getElementById("invSearchInput");
  var sortSel    = document.getElementById("invSortSelect");

  var drawer     = document.getElementById("invFiltersPanel");
  var openBtn    = document.getElementById("invFiltersOpen");
  var applyBtn   = document.getElementById("invFiltersApply");
  var clearBtn   = document.getElementById("invFiltersClear");
  var emptyClear = document.getElementById("invEmptyClear");
  var activeCountEl = document.querySelector("[data-active-filter-count]");

  var catButtons = document.querySelectorAll(".inv-cat");

  if (!grid) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll(".veh-card"));

  /* ------------------------------------------------------------------ */
  /* DOM helpers                                                        */
  /* ------------------------------------------------------------------ */
  function attr(card, name) {
    return (card.getAttribute("data-" + name) || "").toLowerCase();
  }
  function num(card, name) {
    return parseInt(card.getAttribute("data-" + name), 10) || 0;
  }
  function brandLabel(card) {
    var el = card.querySelector(".veh-card__brand");
    return el ? el.textContent.trim() : "";
  }
  function searchText(card) {
    var title = card.querySelector(".veh-card__title");
    var year  = card.querySelector(".veh-card__year");
    return [
      attr(card, "brand"),
      brandLabel(card),
      title ? title.textContent : "",
      year ? year.textContent : ""
    ].join(" ").toLowerCase();
  }

  /* ------------------------------------------------------------------ */
  /* Active category state (drives the pill selector)                   */
  /* ------------------------------------------------------------------ */
  var activeCategory = "";

  function setActiveCategory(value, opts) {
    activeCategory = value || "";
    catButtons.forEach(function (btn) {
      var v = btn.getAttribute("data-category") || "";
      var isActive = v === activeCategory;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });
    if (!opts || !opts.silent) render();
  }

  catButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setActiveCategory(btn.getAttribute("data-category") || "");
    });
  });

  /* ------------------------------------------------------------------ */
  /* Read form state                                                    */
  /* ------------------------------------------------------------------ */
  function readForm() {
    var s = {
      brand: [], category: [], transmission: [], fuel: [],
      condition: [], availability: [],
      priceMin: null, priceMax: null,
      yearMin: null, yearMax: null,
      mileageMin: null, mileageMax: null,
      search: (search && search.value || "").trim().toLowerCase(),
      categoryPill: activeCategory
    };
    if (!form) return s;

    form.querySelectorAll('input[type="checkbox"]:checked').forEach(function (cb) {
      if (s[cb.name]) s[cb.name].push(cb.value);
    });
    ["priceMin", "priceMax", "yearMin", "yearMax", "mileageMin", "mileageMax"].forEach(function (n) {
      var el = form.elements[n];
      if (el && el.value !== "") s[n] = parseFloat(el.value);
    });
    return s;
  }

  /* ------------------------------------------------------------------ */
  /* Predicate                                                          */
  /* ------------------------------------------------------------------ */
  function matches(card, s) {
    if (s.search && searchText(card).indexOf(s.search) === -1) return false;

    if (s.categoryPill) {
      if (attr(card, "category") !== s.categoryPill) return false;
    }

    var groups = ["brand", "category", "transmission", "fuel", "condition", "availability"];
    for (var i = 0; i < groups.length; i++) {
      var key = groups[i];
      if (s[key].length && s[key].indexOf(attr(card, key)) === -1) return false;
    }

    var price = num(card, "price");
    if (s.priceMin !== null && price < s.priceMin) return false;
    if (s.priceMax !== null && price > s.priceMax) return false;

    var year = num(card, "year");
    if (s.yearMin !== null && year < s.yearMin) return false;
    if (s.yearMax !== null && year > s.yearMax) return false;

    var mileage = num(card, "mileage");
    if (s.mileageMin !== null && mileage < s.mileageMin) return false;
    if (s.mileageMax !== null && mileage > s.mileageMax) return false;

    return true;
  }

  /* ------------------------------------------------------------------ */
  /* Sorting                                                            */
  /* ------------------------------------------------------------------ */
  function sortList(list, mode) {
    var copy = list.slice();
    copy.sort(function (a, b) {
      if (mode === "price-asc")  return num(a, "price") - num(b, "price");
      if (mode === "price-desc") return num(b, "price") - num(a, "price");
      if (mode === "oldest")     return num(a, "year") - num(b, "year");
      return num(b, "year") - num(a, "year"); // newest
    });
    return copy;
  }

  /* ------------------------------------------------------------------ */
  /* Render                                                             */
  /* ------------------------------------------------------------------ */
  function render() {
    var s = readForm();
    var sortMode = sortSel ? sortSel.value : "newest";

    var visible = [];
    cards.forEach(function (card) {
      var show = matches(card, s);
      card.hidden = !show;
      if (show) visible.push(card);
    });

    // Reorder visible cards to reflect sort. Hidden ones are detached
    // from the visual flow but remain in the DOM (Django parity).
    sortList(visible, sortMode).forEach(function (card) { grid.appendChild(card); });

    var n = visible.length;
    if (totalEls) totalEls.forEach(function (el) { el.textContent = n; });
    if (countEl) countEl.innerHTML = "Showing <strong>" + n + "</strong> vehicle" + (n === 1 ? "" : "s");
    if (empty) empty.hidden = n !== 0;

    var activeCount = countActive(s);
    if (activeCountEl) {
      activeCountEl.hidden = activeCount === 0;
      activeCountEl.textContent = activeCount;
    }

    renderChips(s);
  }

  function countActive(s) {
    var c = 0;
    ["brand", "category", "transmission", "fuel", "condition", "availability"].forEach(function (k) {
      c += s[k].length;
    });
    ["priceMin", "priceMax", "yearMin", "yearMax", "mileageMin", "mileageMax"].forEach(function (k) {
      if (s[k] !== null) c += 1;
    });
    if (s.search) c += 1;
    if (s.categoryPill) c += 1;
    return c;
  }

  /* ------------------------------------------------------------------ */
  /* Chips                                                              */
  /* ------------------------------------------------------------------ */
  var LABELS = {
    brand:        { porsche: "Porsche", ferrari: "Ferrari", lamborghini: "Lamborghini", "mercedes-benz": "Mercedes-Benz", "rolls-royce": "Rolls-Royce", bmw: "BMW", tesla: "Tesla", ford: "Ford" },
    category:     { suv: "SUVs", offroad: "Jeeps / Off-Road", supercar: "Supercars", sports: "Sports Cars", sedan: "Luxury Sedans", coupe: "Coupes", ev: "Electric Vehicles", pickup: "Pickup Trucks" },
    transmission: { automatic: "Automatic", manual: "Manual" },
    fuel:         { petrol: "Petrol", diesel: "Diesel", hybrid: "Hybrid", electric: "Electric" },
    condition:    { "brand-new": "Brand New", "foreign-used": "Foreign Used", "nigerian-used": "Nigerian Used" },
    availability: { available: "Available", reserved: "Reserved", sold: "Sold" }
  };

  function renderChips(s) {
    if (!chipsEl) return;
    chipsEl.innerHTML = "";

    function chip(label, onRemove) {
      var el = document.createElement("span");
      el.className = "inv-chip";
      var span = document.createElement("span");
      span.textContent = label;
      var x = document.createElement("button");
      x.type = "button";
      x.className = "inv-chip__x";
      x.setAttribute("aria-label", "Remove filter: " + label);
      x.textContent = "×";
      x.addEventListener("click", function () { onRemove(); render(); });
      el.appendChild(span);
      el.appendChild(x);
      chipsEl.appendChild(el);
    }

    // Category pill chip
    if (s.categoryPill) {
      chip("Category: " + (LABELS.category[s.categoryPill] || s.categoryPill), function () {
        setActiveCategory("", { silent: true });
      });
    }

    // Checkbox chips
    ["brand", "category", "transmission", "fuel", "condition", "availability"].forEach(function (key) {
      s[key].forEach(function (val) {
        var label = (LABELS[key] && LABELS[key][val]) || val;
        chip(label, function () {
          var cb = form && form.querySelector('input[name="' + key + '"][value="' + val + '"]');
          if (cb) cb.checked = false;
        });
      });
    });

    // Range chips
    if (s.priceMin !== null) chip("Price ≥ $" + s.priceMin.toLocaleString(), clearField("priceMin"));
    if (s.priceMax !== null) chip("Price ≤ $" + s.priceMax.toLocaleString(), clearField("priceMax"));
    if (s.yearMin !== null) chip("Year ≥ " + s.yearMin, clearField("yearMin"));
    if (s.yearMax !== null) chip("Year ≤ " + s.yearMax, clearField("yearMax"));
    if (s.mileageMin !== null) chip("Mileage ≥ " + s.mileageMin.toLocaleString() + " km", clearField("mileageMin"));
    if (s.mileageMax !== null) chip("Mileage ≤ " + s.mileageMax.toLocaleString() + " km", clearField("mileageMax"));

    if (s.search) {
      chip('Search: "' + s.search + '"', function () {
        if (search) search.value = "";
      });
    }
  }

  function clearField(name) {
    return function () {
      var el = form && form.elements[name];
      if (el) el.value = "";
    };
  }

  /* ------------------------------------------------------------------ */
  /* Drawer                                                             */
  /* ------------------------------------------------------------------ */
  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("vh-menu-open");
    var first = drawer.querySelector("button, input, select");
    if (first) setTimeout(function () { first.focus(); }, 60);
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    var nav = document.getElementById("vhNav");
    var eq  = document.getElementById("vhEnquiry");
    var navOpen = nav && nav.classList.contains("is-open");
    var eqOpen  = eq && eq.classList.contains("is-open");
    if (!navOpen && !eqOpen) document.body.classList.remove("vh-menu-open");
  }

  if (openBtn) openBtn.addEventListener("click", openDrawer);
  if (drawer) {
    drawer.querySelectorAll("[data-drawer-close]").forEach(function (el) {
      el.addEventListener("click", closeDrawer);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && drawer && drawer.classList.contains("is-open")) closeDrawer();
  });

  if (applyBtn) applyBtn.addEventListener("click", function () {
    closeDrawer();
    render();
  });

  function clearAll() {
    if (form) form.reset();
    if (search) search.value = "";
    setActiveCategory("", { silent: true });
    render();
  }
  if (clearBtn) clearBtn.addEventListener("click", clearAll);
  if (emptyClear) emptyClear.addEventListener("click", clearAll);

  /* ------------------------------------------------------------------ */
  /* Live search + sort                                                 */
  /* ------------------------------------------------------------------ */
  if (search) {
    var t = null;
    search.addEventListener("input", function () {
      clearTimeout(t);
      t = setTimeout(render, 160);
    });
  }
  if (sortSel) sortSel.addEventListener("change", render);

  /* ------------------------------------------------------------------ */
  /* Enquire buttons                                                    */
  /* ------------------------------------------------------------------ */
  grid.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-enquire-vehicle]");
    if (!btn) return;
    var vehicle = btn.getAttribute("data-enquire-vehicle") || "";
    var modal = document.getElementById("vhEnquiry");
    var input = modal && modal.querySelector("#eq-vehicle");
    if (input) input.value = vehicle;
    document.dispatchEvent(new CustomEvent("aurex:open-enquiry"));
  });

  /* ------------------------------------------------------------------ */
  /* Init                                                               */
  /* ------------------------------------------------------------------ */
  render();
})();