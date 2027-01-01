(() => {
  const languageToggle = document.getElementById("language-toggle");
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("primary-navigation");
  const supportedLanguages = ["en", "hi"];
  let cmsFounder = null;
  let cmsBoard = [];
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

  async function loadCentralBranding() {
    const apiBase = "https://vgmfoundation-api.vaishnaviglobalngo.workers.dev";
    try {
      const response = await fetch(apiBase + "/api/public/branding", { cache: "no-cache" });
      if (!response.ok) return;
      const data = await response.json();
      const logoUrl = data.branding && data.branding.logo_url;
      if (!logoUrl || typeof logoUrl !== "string") return;
      document.querySelectorAll("[data-vgmf-central-logo]").forEach((logo) => {
        logo.src = logoUrl;
      });
      const favicon = document.getElementById("vgmf-site-favicon");
      if (favicon) {
        favicon.href = logoUrl;
        const extension = (logoUrl.split("?")[0].match(/\.([a-z0-9]+)$/i) || [])[1]?.toLowerCase();
        const faviconTypes = {
          png: "image/png",
          jpg: "image/jpeg",
          jpeg: "image/jpeg",
          webp: "image/webp",
          svg: "image/svg+xml"
        };
        if (faviconTypes[extension]) favicon.type = faviconTypes[extension];
        else favicon.removeAttribute("type");
      }
      const structuredData = document.querySelector('script[type="application/ld+json"]');
      if (structuredData) {
        try {
          const schema = JSON.parse(structuredData.textContent);
          schema.logo = logoUrl;
          structuredData.textContent = JSON.stringify(schema);
        } catch (error) {}
      }
    } catch (error) {
      // Keep the bundled logo if the branding service is temporarily unavailable.
    }
  }
  loadCentralBranding();



  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const copyBankButton = document.getElementById("copy-bank-details");
  if (copyBankButton) {
    copyBankButton.addEventListener("click", async () => {
      const bankText = [
        "Account Holder: VAISHNAVI GLOBAL MISSION FOUNDATION",
        "Bank: Punjab National Bank",
        "Branch: Garhwa (Jharkhand)",
        "City: Garhwa",
        "Branch Address: 1st Floor, Ranka More, Garhwa, Jharkhand - 822114, India",
        "IFSC: PUNB0405100",
        "Account Number: 4051002100008519"
      ].join("\\n");
      const status = document.getElementById("bank-copy-status");
      try {
        await navigator.clipboard.writeText(bankText);
        if (status) status.textContent = document.documentElement.lang === "hi" ? "बैंक विवरण कॉपी हो गए।" : "Bank details copied.";
      } catch (error) {
        if (status) status.textContent = document.documentElement.lang === "hi" ? "कॉपी नहीं हो सका। कृपया विवरण मैन्युअली कॉपी करें।" : "Copy unavailable. Please copy the details manually.";
      }
    });
  }

})();