(() => {
  const languageToggle = document.getElementById("language-toggle");
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("primary-navigation");
  const supportedLanguages = ["en", "hi"];
  let cmsFounder = null;
  let cmsBoard = [];
  let publicActivities = [];
  let activityLoadState = "loading";
  function setLanguage(nextLanguage) {
    if (!supportedLanguages.includes(nextLanguage)) return;
    document.documentElement.lang = nextLanguage;
    document.body.classList.toggle("hindi", nextLanguage === "hi");
    document.querySelectorAll("[data-en][data-hi]").forEach((element) => {
      const translatedText = element.dataset[nextLanguage] || element.dataset.en || "";
      if (element.matches(".hero-content h1")) {
        // Only the fixed, authored hero heading contains intentional span markup.
        element.innerHTML = translatedText;
      } else {
        // All other content, including API-supplied activity text, stays plain text.
        element.textContent = translatedText;
      }
    });
    renderCmsContent(nextLanguage);
    renderPublicActivities(nextLanguage);
    if (languageToggle) {
      languageToggle.textContent = nextLanguage === "en" ? "हिन्दी" : "English";
      languageToggle.setAttribute("aria-label", nextLanguage === "en" ? "Switch language to Hindi" : "Switch language to English");
    }
    if (menuToggle) {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-label", nextLanguage === "hi"
        ? (isOpen ? "नेविगेशन मेन्यू बंद करें" : "नेविगेशन मेन्यू खोलें")
        : (isOpen ? "Close navigation menu" : "Open navigation menu"));
    }
    try { localStorage.setItem("vgm-language", nextLanguage); } catch (error) {}
  }
  let savedLanguage = "en";
  try {
    const storedLanguage = localStorage.getItem("vgm-language");
    if (supportedLanguages.includes(storedLanguage)) savedLanguage = storedLanguage;
  } catch (error) {}
  setLanguage(savedLanguage);
  if (languageToggle) languageToggle.addEventListener("click", () => setLanguage(document.documentElement.lang === "en" ? "hi" : "en"));
  function closeMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.remove("open");
    menuToggle.textContent = "☰";
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", document.documentElement.lang === "hi" ? "नेविगेशन मेन्यू खोलें" : "Open navigation menu");
  }
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuToggle.textContent = isOpen ? "×" : "☰";
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen
        ? (document.documentElement.lang === "hi" ? "नेविगेशन मेन्यू बंद करें" : "Close navigation menu")
        : (document.documentElement.lang === "hi" ? "नेविगेशन मेन्यू खोलें" : "Open navigation menu"));
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        closeMenu();
        menuToggle.focus();
      }
    });
    document.addEventListener("click", (event) => { if (!nav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu(); });
  }

  const heroSlides = Array.from(document.querySelectorAll(".hero-slide"));
  const heroDots = Array.from(document.querySelectorAll(".hero-slide-dot"));
  if (heroSlides.length > 1 && heroDots.length === heroSlides.length) {
    let activeSlide = 0;
    let slideshowTimer;
    const heroFigure = document.querySelector(".hero-visual");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function showHeroSlide(index) {
      activeSlide = (index + heroSlides.length) % heroSlides.length;
      heroSlides.forEach((slide, i) => slide.classList.toggle("is-active", i === activeSlide));
      heroDots.forEach((dot, i) => {
        const active = i === activeSlide;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-pressed", String(active));
      });
    }
    function stopHeroTimer() {
      if (slideshowTimer) window.clearInterval(slideshowTimer);
      slideshowTimer = undefined;
    }
    function startHeroTimer() {
      stopHeroTimer();
      if (!reducedMotion && !document.hidden) {
        slideshowTimer = window.setInterval(() => showHeroSlide(activeSlide + 1), 5500);
      }
    }
    heroDots.forEach((dot, i) => dot.addEventListener("click", () => {
      showHeroSlide(i);
      startHeroTimer();
    }));
    if (heroFigure) {
      heroFigure.addEventListener("mouseenter", stopHeroTimer);
      heroFigure.addEventListener("mouseleave", startHeroTimer);
      heroFigure.addEventListener("focusin", stopHeroTimer);
      heroFigure.addEventListener("focusout", startHeroTimer);
    }
    document.addEventListener("visibilitychange", () => document.hidden ? stopHeroTimer() : startHeroTimer());
    startHeroTimer();
  }

  function renderPublicActivities(language) {
    const grid = document.getElementById("vgmf-live-activities");
    const status = document.getElementById("vgmf-live-activities-status");
    if (!grid || !status) return;

    grid.replaceChildren();
    grid.setAttribute("aria-busy", activityLoadState === "loading" ? "true" : "false");

    if (activityLoadState === "loading") {
      status.hidden = false;
      status.textContent = language === "hi" ? "गतिविधियों की जानकारी लोड हो रही है…" : "Loading activity updates…";
      return;
    }
    if (activityLoadState === "error") {
      status.hidden = false;
      status.textContent = language === "hi"
        ? "गतिविधियों की जानकारी अभी उपलब्ध नहीं है। कृपया बाद में पुनः देखें।"
        : "Activity updates are temporarily unavailable. Please check back later.";
      return;
    }
    if (!publicActivities.length) {
      status.hidden = false;
      status.textContent = language === "hi"
        ? "अभी तक कोई प्रकाशित गतिविधि उपलब्ध नहीं है।"
        : "No published activity updates are available yet.";
      return;
    }

    status.hidden = true;
    publicActivities.forEach((activity) => {
      const card = document.createElement("article");
      card.className = "programme-card activity-photo-card";

      const photo = Array.isArray(activity.photos) ? activity.photos[0] : null;
      if (photo && typeof photo.url === "string") {
        try {
          const photoUrl = new URL(photo.url);
          if (photoUrl.protocol === "https:" && photoUrl.hostname === "raw.githubusercontent.com") {
            const img = document.createElement("img");
            img.className = "activity-photo";
            img.src = photoUrl.href;
            img.alt = language === "hi"
              ? (photo.alt_hi || photo.alt_en || activity.title_hi || activity.title_en || "गतिविधि का चित्र")
              : (photo.alt_en || photo.alt_hi || activity.title_en || activity.title_hi || "Activity photograph");
            img.loading = "lazy";
            img.decoding = "async";
            card.appendChild(img);
          }
        } catch (error) {
          // Ignore an invalid image URL and keep the activity text available.
        }
      }

      const title = document.createElement("h3");
      title.textContent = language === "hi"
        ? (activity.title_hi || activity.title_en || "")
        : (activity.title_en || activity.title_hi || "");
      card.appendChild(title);

      const descriptionText = language === "hi"
        ? (activity.description_hi || activity.description_en || "")
        : (activity.description_en || activity.description_hi || "");
      if (descriptionText) {
        const description = document.createElement("p");
        description.textContent = descriptionText;
        card.appendChild(description);
      }

      const rawDate = activity.activity_date || activity.date;
      if (rawDate) {
        const dateInput = String(rawDate);
        const parsedDate = new Date(dateInput.length === 10 ? dateInput + "T00:00:00" : dateInput);
        const dateText = Number.isNaN(parsedDate.getTime())
          ? dateInput
          : new Intl.DateTimeFormat(language === "hi" ? "hi-IN" : "en-IN", {
              day: "numeric", month: "short", year: "numeric"
            }).format(parsedDate);
        const meta = document.createElement("small");
        meta.textContent = language === "hi" ? "गतिविधि की तिथि · " + dateText : "Activity date · " + dateText;
        card.appendChild(meta);
      }

      grid.appendChild(card);
    });
  }

  async function loadPublicActivities() {
    const apiBase = "https://vgmfoundation-api.vaishnaviglobalngo.workers.dev";
    try {
      const response = await fetch(apiBase + "/api/public/activities", {
        method: "GET",
        headers: { "Accept": "application/json" },
        cache: "no-store"
      });
      if (!response.ok) throw new Error("Public activities unavailable");
      const data = await response.json();
      if (!data || data.success !== true || !Array.isArray(data.activities)) {
        throw new Error("Unexpected public activities response");
      }
      publicActivities = data.activities;
      activityLoadState = "loaded";
    } catch (error) {
      publicActivities = [];
      activityLoadState = "error";
    }
    renderPublicActivities(document.documentElement.lang || "en");
  }

  function renderCmsContent(language) {
    const f = cmsFounder;
    if (f) {
      const pick = (en, hi) => language === "hi" ? (hi || en || "") : (en || hi || "");
      const photo = document.querySelector(".vgmf-founder-image");
      const name = document.querySelector(".vgmf-founder-bio h3");
      const kicker = document.querySelector(".vgmf-founder-bio .vgmf-kicker");
      const position = document.querySelector(".vgmf-founder-position");
      const bio = document.querySelector(".vgmf-founder-bio > p:last-child");
      const heading = document.querySelector(".vgmf-message-heading h3");
      const signature = document.querySelector(".vgmf-message-signature");
      const role = document.querySelector(".vgmf-message-role");
      const copy = document.querySelector(".vgmf-message-copy");
      const copyRest = document.querySelector(".vgmf-message-copy-rest");
      if (photo && f.photo_url) photo.src = f.photo_url;
      if (photo) photo.alt = pick(f.name_en, f.name_hi) + ", " + pick(f.designation_en, f.designation_hi);
      if (name) name.textContent = pick(f.name_en, f.name_hi);
      if (kicker) kicker.textContent = pick(f.designation_en, f.designation_hi).toUpperCase();
      if (position) position.textContent = pick(f.designation_en, f.designation_hi);
      if (bio) bio.textContent = pick(f.bio_en, f.bio_hi);
      if (heading) heading.textContent = pick(f.message_heading_en, f.message_heading_hi);
      if (signature) signature.textContent = pick(f.message_signature_en, f.message_signature_hi);
      if (role) role.textContent = pick(f.message_role_en, f.message_role_hi).replace(/\s*,\s*VGMF\s*$/i, "").trim();
      const messageParagraphs = String(pick(f.message_en, f.message_hi)).split(/\n\s*\n/).filter(Boolean);
      if (copy) {
        copy.replaceChildren();
        if (messageParagraphs[0]) {
          const p = document.createElement("p");
          p.textContent = messageParagraphs[0];
          copy.appendChild(p);
        }
      }
      if (copyRest) {
        copyRest.replaceChildren();
        messageParagraphs.slice(1).forEach((paragraph) => {
          const p = document.createElement("p");
          p.textContent = paragraph;
          copyRest.appendChild(p);
        });
      }
    }
    const grid = document.querySelector(".vgmf-board-grid");
    if (grid && Array.isArray(cmsBoard)) {
      grid.replaceChildren();
      cmsBoard.forEach((member) => {
        const card = document.createElement("article");
        card.className = "vgmf-board-card";
        if (member.photo_url) {
          const img = document.createElement("img");
          img.className = "vgmf-board-photo";
          img.src = member.photo_url;
          img.alt = language === "hi" ? (member.name_hi || member.name_en) : (member.name_en || member.name_hi);
          img.loading = "lazy";
          card.appendChild(img);
        } else {
          const initials = String(member.name_en || member.name_hi || "?").trim().split(/\s+/).slice(0, 2).map(x => x[0] || "").join("").toUpperCase();
          const placeholder = document.createElement("div");
          placeholder.className = "vgmf-board-placeholder";
          placeholder.setAttribute("role", "img");
          placeholder.setAttribute("aria-label", "Photo to be added");
          placeholder.textContent = initials;
          card.appendChild(placeholder);
        }
        const name = document.createElement("h4");
        name.className = "vgmf-board-name";
        name.append(document.createTextNode(language === "hi" ? (member.name_hi || member.name_en || "") : (member.name_en || member.name_hi || "")));
        const roleHi = {Chairman:"अध्यक्ष", "Vice Chairman":"उपाध्यक्ष", "Managing Director":"प्रबंध निदेशक", Director:"निदेशक", Secretary:"सचिव", Treasurer:"कोषाध्यक्ष", "Executive Director":"कार्यकारी निदेशक", "Additional Director":"अतिरिक्त निदेशक"};
        const designation = document.createElement("span");
        designation.className = "vgmf-board-inline-designation";
        designation.textContent = "(" + (language === "hi" ? (roleHi[member.designation] || member.designation || "") : (member.designation || "")) + ")";
        name.appendChild(designation);
        const nameRule = document.createElement("span");
        nameRule.className = "vgmf-board-name-rule";
        nameRule.setAttribute("aria-hidden", "true");
        name.appendChild(nameRule);
        const heading = document.createElement("div");
        heading.className = "vgmf-board-heading";
        heading.appendChild(name);
        card.appendChild(heading);
        const bioValue = language === "hi" ? (member.bio_hi || member.bio_en) : (member.bio_en || member.bio_hi);
        if (bioValue) {
          const bio = document.createElement("p");
          bio.className = "vgmf-board-bio";
          bio.textContent = bioValue;
          card.appendChild(bio);
        }
        grid.appendChild(card);
      });
      const note = document.querySelector(".vgmf-board-note");
      if (note) note.hidden = cmsBoard.length > 0;
    }
  }

  async function loadCmsContent() {
    const apiBase = "https://vgmfoundation-api.vaishnaviglobalngo.workers.dev";
    try {
      const [founderResponse, boardResponse] = await Promise.all([
        fetch(apiBase + "/api/public/founder"),
        fetch(apiBase + "/api/public/board")
      ]);
      if (!founderResponse.ok || !boardResponse.ok) throw new Error("Public CMS unavailable");
      const founderData = await founderResponse.json();
      const boardData = await boardResponse.json();
      cmsFounder = founderData.founder || null;
      cmsBoard = Array.isArray(boardData.members) ? boardData.members : [];
      renderCmsContent(document.documentElement.lang || "en");
    } catch (error) {
      // Keep the current static founder and board content as a resilient fallback.
    }
  }
  loadCmsContent();
  loadPublicActivities();

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();