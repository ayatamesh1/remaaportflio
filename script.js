const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const i18n = window.PORTFOLIO_I18N || {};
const langButtons = document.querySelectorAll(".lang-btn[data-lang]");
const rtlLanguages = ["ar", "he"];
const themeToggle = document.getElementById("themeToggle");
const currentPage = document.body.dataset.page;
const langStorageKey = "portfolio_lang_v2";
const themeStorageKey = "portfolio_theme_v2";

const getTextByPath = (obj, path) =>
  path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : null), obj);

const applyLanguage = (lang) => {
  const dict = i18n[lang];
  if (!dict) return;

  document.documentElement.lang = lang;
  document.documentElement.dir = rtlLanguages.includes(lang) ? "rtl" : "ltr";
  localStorage.setItem(langStorageKey, lang);

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    const value = getTextByPath(dict, key);
    if (value !== null) node.textContent = value;
  });

  document.querySelectorAll("[data-i18n-alt]").forEach((node) => {
    const key = node.getAttribute("data-i18n-alt");
    const value = getTextByPath(dict, key);
    if (value !== null) node.setAttribute("alt", value);
  });

  const pageTitle = getTextByPath(dict, `pageTitles.${currentPage}`);
  if (pageTitle) document.title = pageTitle;

  langButtons.forEach((btn) => btn.classList.toggle("active", btn.dataset.lang === lang));
};

const applyTheme = (theme) => {
  document.body.setAttribute("data-theme", theme);
  localStorage.setItem(themeStorageKey, theme);

  if (themeToggle) {
    const isLight = theme === "light";
    themeToggle.textContent = isLight ? "DARK" : "LIGHT";
    themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  }
};

document.querySelectorAll("[data-page-link]").forEach((link) => {
  link.classList.toggle("active", link.dataset.pageLink === currentPage);
});

langButtons.forEach((btn) => {
  btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
});

applyLanguage(localStorage.getItem(langStorageKey) || "ar");
applyTheme(localStorage.getItem(themeStorageKey) || "light");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = (document.body.getAttribute("data-theme") || "light") === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
  });
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: 0.18 }
);

document.querySelectorAll(".reveal").forEach((el, index) => {
  el.style.transitionDelay = `${Math.min(index * 90, 360)}ms`;
  observer.observe(el);
});

if (window.matchMedia("(pointer:fine)").matches) {
  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateY = ((x - centerX) / centerX) * 5;
      const rotateX = ((centerY - y) / centerY) * 5;

      card.style.transform =
        `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

const setupTrainViewports = () => {
  document.querySelectorAll(".train-viewport").forEach((viewport) => {
    const tracks = viewport.querySelectorAll(".train-track");
    if (tracks.length < 2) return;

    const primary = tracks[0];
    const mirror = tracks[1];
    const requiredWidth = viewport.clientWidth * 1.3;

    while (primary.scrollWidth < requiredWidth && primary.children.length > 0) {
      const clone = primary.children[0]?.cloneNode(true);
      if (!clone) break;
      primary.appendChild(clone);
    }

    mirror.innerHTML = primary.innerHTML;
    viewport.style.setProperty("--train-distance", `${primary.scrollWidth}px`);
  });
};

setupTrainViewports();
window.addEventListener("resize", setupTrainViewports);
