"use strict";

const themeToggle = document.querySelector("#themeToggle");
const progressBar = document.querySelector("#progressBar");
const backToTop = document.querySelector("#backToTop");
const filterButtons = document.querySelectorAll(".filter");
const searchInput = document.querySelector("#trendSearch");
const trendCards = document.querySelectorAll(".trend-card");
const resultCount = document.querySelector("#resultCount");
const emptyMessage = document.querySelector("#emptyMessage");

let activeFilter = "all";

function setTheme(isDark) {
  document.body.classList.toggle("dark", isDark);
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.textContent = isDark ? "ライト表示" : "ダーク表示";

  try {
    localStorage.setItem("testwebpage-theme", isDark ? "dark" : "light");
  } catch (error) {
    // localStorage が使えない環境でも表示切り替え自体は継続します。
  }
}

function initializeTheme() {
  let savedTheme = null;

  try {
    savedTheme = localStorage.getItem("testwebpage-theme");
  } catch (error) {
    savedTheme = null;
  }

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  setTheme(savedTheme ? savedTheme === "dark" : prefersDark);
}

function updateScrollUI() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;

  progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  backToTop.classList.toggle("is-visible", window.scrollY > 600);
}

function normalizeText(text) {
  return text.toLocaleLowerCase("ja-JP").trim();
}

function updateTrendVisibility() {
  const keyword = normalizeText(searchInput.value);
  let visibleCount = 0;

  trendCards.forEach((card) => {
    const categories = card.dataset.category.split(" ");
    const searchableText = normalizeText(`${card.textContent} ${card.dataset.keywords || ""}`);
    const matchesFilter = activeFilter === "all" || categories.includes(activeFilter);
    const matchesKeyword = keyword === "" || searchableText.includes(keyword);
    const isVisible = matchesFilter && matchesKeyword;

    card.hidden = !isVisible;
    if (isVisible) visibleCount += 1;
  });

  resultCount.textContent = `${visibleCount}件のトレンドを表示しています。`;
  emptyMessage.hidden = visibleCount !== 0;
}

function animateCount(element) {
  const target = Number(element.dataset.count);
  const decimals = Number(element.dataset.decimals || 0);
  const duration = 1100;
  const startTime = performance.now();

  function tick(now) {
    const elapsed = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - elapsed, 3);
    element.textContent = (target * eased).toFixed(decimals);

    if (elapsed < 1) {
      requestAnimationFrame(tick);
    } else {
      element.textContent = target.toFixed(decimals);
    }
  }

  requestAnimationFrame(tick);
}

function initializeCounters() {
  const counters = document.querySelectorAll("[data-count]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    counters.forEach((counter) => {
      const decimals = Number(counter.dataset.decimals || 0);
      counter.textContent = Number(counter.dataset.count).toFixed(decimals);
    });
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.45 });

  counters.forEach((counter) => observer.observe(counter));
}

themeToggle.addEventListener("click", () => {
  setTheme(!document.body.classList.contains("dark"));
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;

    filterButtons.forEach((item) => {
      item.classList.toggle("is-active", item === button);
    });

    updateTrendVisibility();
  });
});

searchInput.addEventListener("input", updateTrendVisibility);

document.querySelectorAll(".details-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const details = button.nextElementSibling;
    const willOpen = details.hidden;

    details.hidden = !willOpen;
    button.setAttribute("aria-expanded", String(willOpen));
    button.textContent = willOpen ? "閉じる" : "詳しく見る";
  });
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener("scroll", updateScrollUI, { passive: true });
window.addEventListener("resize", updateScrollUI);

initializeTheme();
updateTrendVisibility();
updateScrollUI();
initializeCounters();
