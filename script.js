(() => {
  const languageToggle = document.getElementById("language-toggle");
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("primary-navigation");
  const supportedLanguages = ["en", "hi"];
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
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();