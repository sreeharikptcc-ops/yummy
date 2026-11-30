(function () {
  "use strict";

  const header = document.getElementById("siteHeader");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  const menuGrid = document.getElementById("menuGrid");
  const menuCount = document.getElementById("menuCount");
  const menuEmpty = document.getElementById("menuEmpty");
  const menuSearch = document.getElementById("menuSearch");
  const clearSearch = document.getElementById("clearSearch");
  const resetMenuBtn = document.getElementById("resetMenuBtn");
  const categoryTabs = document.getElementById("categoryTabs");

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  let activeCategory = "all";
  let searchQuery = "";

  // 1. Header Scroll State
  function handleScroll() {
    if (window.scrollY > 40) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  }
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // 2. Mobile Navigation
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Render Menu Cards
  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function renderMenu() {
    const items = window.YUMMYO_MENU || [];
    const query = searchQuery.trim().toLowerCase();

    const filtered = items.filter((item) => {
      const matchesCat = activeCategory === "all" || item.category === activeCategory;
      if (!matchesCat) return false;
      if (!query) return true;

      const haystack = [
        item.name,
        item.malayalam || "",
        item.categoryLabel,
        item.description,
        item.badge || "",
        item.note || ""
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });

    menuGrid.innerHTML = "";

    if (filtered.length === 0) {
      menuEmpty.hidden = false;
      menuCount.textContent = "0 dishes found";
      return;
    }

    menuEmpty.hidden = true;
    menuCount.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? "specialty" : "specialties"}`;

    const frag = document.createDocumentFragment();

    filtered.forEach((item) => {
      const card = document.createElement("article");
      card.className = "menu-card";

      const variantsHtml = (item.variants || [])
        .map(
          (v) => `
          <span class="variant-pill">
            <span class="variant-label">${escapeHtml(v.label)}</span>
            <span class="variant-price">${escapeHtml(v.price)}</span>
          </span>`
        )
        .join("");

      card.innerHTML = `
        <div class="menu-card-top">
          <span class="menu-cat-label">${escapeHtml(item.categoryLabel)}</span>
          ${item.badge ? `<span class="menu-badge">${escapeHtml(item.badge)}</span>` : ""}
        </div>
        <div class="menu-title-row">
          <h3>${escapeHtml(item.name)}</h3>
          ${item.malayalam ? `<span class="menu-ml">${escapeHtml(item.malayalam)}</span>` : ""}
        </div>
        <p class="menu-desc">${escapeHtml(item.description)}</p>
        <div class="menu-variants">${variantsHtml}</div>
        ${item.note ? `<div class="menu-note">${escapeHtml(item.note)}</div>` : ""}
      `;

      frag.appendChild(card);
    });

    menuGrid.appendChild(frag);
  }

  // 4. Category Tabs & Search Events
  if (categoryTabs) {
    categoryTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (!btn) return;

      categoryTabs.querySelectorAll(".tab-btn").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      activeCategory = btn.dataset.category || "all";
      renderMenu();
    });
  }

  if (menuSearch) {
    menuSearch.addEventListener("input", () => {
      searchQuery = menuSearch.value;
      clearSearch.hidden = searchQuery.length === 0;
      renderMenu();
    });
  }

  if (clearSearch) {
    clearSearch.addEventListener("click", () => {
      searchQuery = "";
      menuSearch.value = "";
      clearSearch.hidden = true;
      menuSearch.focus();
      renderMenu();
    });
  }

  if (resetMenuBtn) {
    resetMenuBtn.addEventListener("click", () => {
      searchQuery = "";
      activeCategory = "all";
      if (menuSearch) menuSearch.value = "";
      if (clearSearch) clearSearch.hidden = true;
      if (categoryTabs) {
        categoryTabs.querySelectorAll(".tab-btn").forEach((b) => {
          const isAll = b.dataset.category === "all";
          b.classList.toggle("active", isAll);
          b.setAttribute("aria-selected", String(isAll));
        });
      }
      renderMenu();
    });
  }

  renderMenu();

  // 5. Lightbox Gallery
  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Yummyo Resto & Bakery Preview";
    lightboxCaption.textContent = caption || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".gallery-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      openLightbox(tile.dataset.img, tile.dataset.caption);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });

  // 6. Scroll Reveal Observer (and instant reveal on anchor jump)
  const revealEls = document.querySelectorAll(".reveal");
  function revealSectionByHash(hash) {
    if (!hash || hash.length < 2) return;
    const target = document.querySelector(hash);
    if (!target) return;
    target.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 80px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", () => {
      revealSectionByHash(anchor.getAttribute("href"));
    });
  });
  window.addEventListener("hashchange", () => revealSectionByHash(window.location.hash));
  if (window.location.hash) {
    revealSectionByHash(window.location.hash);
  }

  // 7. Footer Year
  const yearEl = document.getElementById("yearNow");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
