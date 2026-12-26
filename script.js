
// ========================================
// FORM STUDIO — MAIN SCRIPT
// ========================================


// 1. MOBILE MENU

const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");

function closeMenu() {
  if (!menuToggle || !nav) return;

  nav.classList.remove("open");
  menuToggle.textContent = "☰";
  menuToggle.setAttribute("aria-label", "Открыть меню");
  menuToggle.setAttribute("aria-expanded", "false");
}

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");

    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Закрыть меню" : "Открыть меню"
    );
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", event => {
    if (
      nav.classList.contains("open") &&
      !nav.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });
}


// 2. ACCESSIBILITY / MOTION

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;


// 3. AMBIENT 3D PHONE

const device = document.querySelector(".ambient-device");

const scenes = [
  { x: "25vw", y: "0vh", rx: "7deg", ry: "-24deg", rz: "-10deg", scale: 1 },
  { x: "-27vw", y: "8vh", rx: "-8deg", ry: "22deg", rz: "9deg", scale: .86 },
  { x: "25vw", y: "-5vh", rx: "9deg", ry: "-28deg", rz: "-8deg", scale: .92 },
  { x: "-23vw", y: "2vh", rx: "-6deg", ry: "25deg", rz: "12deg", scale: .82 },
  { x: "20vw", y: "0vh", rx: "7deg", ry: "-20deg", rz: "-8deg", scale: .9 }
];

function updateScene() {
  if (!device) return;

  if (prefersReducedMotion) {
    device.style.setProperty("--device-x", "25vw");
    device.style.setProperty("--device-y", "0vh");
    device.style.setProperty("--device-rx", "7deg");
    device.style.setProperty("--device-ry", "-24deg");
    device.style.setProperty("--device-rz", "-10deg");
    device.style.setProperty("--device-scale", ".9");
    return;
  }

  const maxScroll =
    document.documentElement.scrollHeight - window.innerHeight;

  const progress = maxScroll > 0
    ? Math.max(0, Math.min(1, window.scrollY / maxScroll))
    : 0;

  const position = progress * (scenes.length - 1);
  const index = Math.floor(position);
  const nextIndex = Math.min(index + 1, scenes.length - 1);
  const mix = position - index;

  const current = scenes[index];
  const next = scenes[nextIndex];

  const interpolate = (a, b) => a + (b - a) * mix;
  const number = value => parseFloat(value);
  const viewportX = value => number(value) * window.innerWidth / 100;
  const viewportY = value => number(value) * window.innerHeight / 100;

  device.style.setProperty(
    "--device-x",
    `${interpolate(viewportX(current.x), viewportX(next.x))}px`
  );

  device.style.setProperty(
    "--device-y",
    `${interpolate(viewportY(current.y), viewportY(next.y))}px`
  );

  ["rx", "ry", "rz"].forEach(axis => {
    device.style.setProperty(
      `--device-${axis}`,
      `${interpolate(number(current[axis]), number(next[axis]))}deg`
    );
  });

  device.style.setProperty(
    "--device-scale",
    interpolate(current.scale, next.scale)
  );
}

let sceneFrame = false;

function requestSceneUpdate() {
  if (sceneFrame) return;

  sceneFrame = true;

  requestAnimationFrame(() => {
    updateScene();
    sceneFrame = false;
  });
}

window.addEventListener("scroll", requestSceneUpdate, { passive: true });
window.addEventListener("resize", requestSceneUpdate);
updateScene();


// 4. REVEAL ANIMATIONS

const revealElements = document.querySelectorAll(
  ".section-heading, .project-card, .service, " +
  ".calculator-panel, .calculator-result, .process-step, " +
  ".about h2, .request-form, .contact h2"
);

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach(element => {
    element.classList.add("visible");
  });
} else {
  revealElements.forEach(element => {
    element.classList.add("reveal");
  });

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });
}


// 5. PRICE CALCULATOR

const priceElement = document.getElementById("calcPrice");
const pageCountElement = document.getElementById("pagesCount");
const pagesMinus = document.getElementById("pagesMinus");
const pagesPlus = document.getElementById("pagesPlus");

let pageCount = 1;

// Начальная цена синхронизирована с HTML: от 8 000 ₽.
const basePrices = {
  landing: 5000,
  business: 9000,
  shop: 15000,
  custom: 18000
};

const extraPrices = {
  animation: 700,
  form: 500,
  catalog: 1500,
  booking: 1500
};

const typeNames = {
  landing: "Лендинг",
  business: "Сайт компании",
  shop: "Интернет-магазин",
  custom: "Индивидуальный проект"
};

function getSelectedType() {
  return document.querySelector(
    'input[name="siteType"]:checked'
  )?.value || "landing";
}

function getSelectedExtras() {
  return [...document.querySelectorAll(".calc-extras input:checked")];
}

function calculatePrice() {
  const type = getSelectedType();
  let total = basePrices[type] ?? basePrices.landing;

  total += Math.max(0, pageCount - 1) * 2000;

  getSelectedExtras().forEach(input => {
    total += extraPrices[input.value] || 0;
  });

  if (priceElement) {
    priceElement.textContent =
      `от ${total.toLocaleString("ru-RU")} ₽`;
  }

  document.querySelectorAll(".calc-option").forEach(option => {
    const input = option.querySelector("input");
    option.classList.toggle("selected", Boolean(input?.checked));
  });

  return total;
}

function updatePages(value) {
  pageCount = Math.max(1, Math.min(20, value));

  if (pageCountElement) {
    pageCountElement.textContent = pageCount;
  }

  if (pagesMinus) pagesMinus.disabled = pageCount <= 1;
  if (pagesPlus) pagesPlus.disabled = pageCount >= 20;

  calculatePrice();
}

document.querySelectorAll('input[name="siteType"]').forEach(input => {
  input.addEventListener("change", calculatePrice);
});

document.querySelectorAll(".calc-extras input").forEach(input => {
  input.addEventListener("change", calculatePrice);
});

pagesMinus?.addEventListener("click", () => {
  updatePages(pageCount - 1);
});

pagesPlus?.addEventListener("click", () => {
  updatePages(pageCount + 1);
});

updatePages(1);


// 6. TELEGRAM ESTIMATE

const estimateButton = document.getElementById("useEstimate");

estimateButton?.addEventListener("click", () => {
  const extras = getSelectedExtras().map(input => {
    return input.parentElement.textContent.trim();
  });

  const price = calculatePrice();

  const message = [
    "Здравствуйте! Хочу обсудить создание сайта.",
    "",
    `Тип проекта: ${typeNames[getSelectedType()]}`,
    `Количество страниц: ${pageCount}`,
    `Дополнительные функции: ${
      extras.length ? extras.join(", ") : "Не выбраны"
    }`,
    `Предварительная стоимость: от ${price.toLocaleString("ru-RU")} ₽`
  ].join("\n");

  window.open(
    `https://t.me/bloozy9?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer"
  );
});


// 7. SMART REQUEST FORM

const requestForm = document.getElementById("requestForm");
const formMessage = document.getElementById("formMessage");

requestForm?.addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("clientName")?.value.trim();
  const type = document.getElementById("requestType")?.value;
  const details = document.getElementById("requestDetails")?.value.trim();

  if (!name || !type) return;

  const message = [
    "Здравствуйте! Хочу обсудить создание сайта.",
    "",
    `Имя: ${name}`,
    `Тип проекта: ${type}`,
    `Описание: ${details || "Пока нет подробностей."}`
  ].join("\n");

  if (formMessage) {
    formMessage.textContent =
      "Открываем Telegram с подготовленной заявкой...";
  }

  window.open(
    `https://t.me/bloozy9?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer"
  );
});


// 8. INTERACTIVE PROCESS

const processSteps = document.querySelectorAll(".process-step");
const processDescription = document.getElementById("processDescription");

const processTexts = [
  "Вы рассказываете о своей идее, а мы уточняем цели и задачи будущего сайта.",
  "Обсуждаем стиль, структуру, необходимые функции и согласуем основные детали.",
  "Разрабатываем визуальную концепцию и продумываем удобство взаимодействия.",
  "Собираем страницы, добавляем функции и адаптируем сайт под разные устройства.",
  "Проверяем результат, исправляем недочёты и передаём готовый сайт."
];

function activateProcessStep(index) {
  processSteps.forEach((step, stepIndex) => {
    const active = stepIndex === index;

    step.classList.toggle("active", active);
    step.setAttribute("aria-pressed", String(active));
  });

  if (!processDescription) return;

  const number = document.createElement("span");
  number.textContent = `ЭТАП 0${index + 1}`;

  const description = document.createElement("p");
  description.textContent = processTexts[index];

  processDescription.replaceChildren(number, description);
}

processSteps.forEach((step, index) => {
  step.addEventListener("click", () => {
    activateProcessStep(index);
  });
});


// 9. PROJECT CASES

const cases = {
  sorrel: {
    category: "COFFEE SHOP / WEB DESIGN",
    title: "Sorrel.",
    description:
      "Концептуальный сайт кофейни с акцентом на атмосферу, визуальную подачу и удобное знакомство с заведением.",
    details: [
      ["Направление", "Кофейня и гастрономия"],
      ["Стиль", "Тёплый, современный"],
      ["Задача", "Представить бренд онлайн"],
      ["Фокус", "Визуал и удобство"]
    ],
    url: "./Sorrel/index.html"
  },

  blackline: {
    category: "BARBERSHOP / WEB DESIGN",
    title: "BLACKLINE.",
    description:
      "Строгий сайт барбершопа с контрастной визуальной системой, выразительной типографикой и акцентом на характер бренда.",
    details: [
      ["Направление", "Барбершоп"],
      ["Стиль", "Тёмный, минималистичный"],
      ["Задача", "Представить услуги"],
      ["Фокус", "Атмосфера и структура"]
    ],
    url: "./BLACKLINE/index.html"
  },

  noctra: {
    category: "PERFUME BRAND / 3D EXPERIENCE",
    title: "NOCTRA.",
    description:
      "Цифровой опыт для нишевого парфюмерного бренда. Проект сочетает выразительную визуальную подачу, 3D-флакон и атмосферу коллекции.",
    details: [
      ["Направление", "Парфюмерный бренд"],
      ["Стиль", "Тёмный, кинематографичный"],
      ["Задача", "Создать цифровой образ бренда"],
      ["Фокус", "3D, анимация и атмосфера"]
    ],
    url: "./NOCTRA/index.html"
  },

  bigbro: {
    category: "BARBERSHOP NETWORK / WEB DESIGN",
    title: "BIG BRO.",
    description:
      "Концепция цифровой платформы для сети мужских парикмахерских. Проект объединяет фирменную подачу, поиск филиалов и удобную систему записи.",
    details: [
      ["Направление", "Сеть барбершопов"],
      ["Стиль", "Тёмный, премиальный"],
      ["Задача", "Представить сеть и филиалы"],
      ["Фокус", "Поиск городов и онлайн-запись"],
      ["Статус", "Независимая концепция"]
    ],
    url: "./BIG BRO/index.html"
  }
};

const caseModal = document.getElementById("caseModal");
const caseTitle = document.getElementById("caseTitle");
const caseCategory = document.getElementById("caseCategory");
const caseDescription = document.getElementById("caseDescription");
const caseDetails = document.getElementById("caseDetails");
const caseVisit = document.getElementById("caseVisit");
const caseClose = document.querySelector(".case-close");

let lastFocusedElement = null;

function openCase(key) {
  const project = cases[key];

  if (
    !project ||
    !caseModal ||
    !caseTitle ||
    !caseCategory ||
    !caseDescription ||
    !caseDetails ||
    !caseVisit
  ) return;

  lastFocusedElement = document.activeElement;

  caseCategory.textContent = project.category;
  caseTitle.textContent = project.title;
  caseDescription.textContent = project.description;
  caseVisit.href = project.url;

  caseDetails.replaceChildren();

  project.details.forEach(([label, value]) => {
    const item = document.createElement("div");
    item.className = "case-detail";

    const strong = document.createElement("strong");
    strong.textContent = label;

    const span = document.createElement("span");
    span.textContent = value;

    item.append(strong, span);
    caseDetails.appendChild(item);
  });

  caseModal.classList.add("open");
  caseModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  caseClose?.focus();
}

function closeCase() {
  if (!caseModal?.classList.contains("open")) return;

  caseModal.classList.remove("open");
  caseModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  lastFocusedElement?.focus();
}

document.querySelectorAll("[data-open-case]").forEach(button => {
  button.addEventListener("click", () => {
    openCase(button.dataset.openCase);
  });
});

document.querySelectorAll("[data-close-case]").forEach(button => {
  button.addEventListener("click", closeCase);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeCase();

  if (
    event.key === "Tab" &&
    caseModal?.classList.contains("open")
  ) {
    const focusable = caseModal.querySelectorAll(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});



// 10. INTERACTIVE MOTION UPGRADE V4.1

if (!prefersReducedMotion) {

  // CURSOR SPOTLIGHT

  const spotlight = document.createElement("div");
  spotlight.className = "cursor-spotlight";
  document.body.appendChild(spotlight);

  let pointerFrame = false;
  let pointerX = -1000;
  let pointerY = -1000;

  document.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;

    pointerX = event.clientX;
    pointerY = event.clientY;

    if (pointerFrame) return;
    pointerFrame = true;

    requestAnimationFrame(() => {
      spotlight.style.setProperty("--pointer-x", `${pointerX}px`);
      spotlight.style.setProperty("--pointer-y", `${pointerY}px`);
      pointerFrame = false;
    });
  }, { passive: true });

  // SCROLL PROGRESS

  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress";
  document.body.appendChild(progressBar);

  let progressFrame = false;

  function updateScrollProgress() {
    if (progressFrame) return;
    progressFrame = true;

    requestAnimationFrame(() => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

      const progress = maxScroll > 0
        ? Math.min(1, window.scrollY / maxScroll)
        : 0;

      progressBar.style.transform = `scaleX(${progress})`;
      progressFrame = false;
    });
  }

  window.addEventListener("scroll", updateScrollProgress, {
    passive: true
  });

  window.addEventListener("resize", updateScrollProgress);
  updateScrollProgress();

  // MAGNETIC BUTTONS

  document.querySelectorAll(
    ".button, .header-cta, .case-button"
  ).forEach(button => {

    button.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || window.innerWidth <= 650) return;

      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;

      button.style.translate =
        `${x * 0.06}px ${y * 0.08}px`;
    });

    button.addEventListener("pointerleave", () => {
      button.style.translate = "";
    });
  });

  // 3D PROJECT TILT + IMAGE PARALLAX

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {

    document.querySelectorAll(".project-card").forEach(card => {

      const link = card.querySelector(".project-link");
      const image = link?.querySelector("img");

      if (!link) return;

      link.addEventListener("pointermove", event => {
        const rect = link.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        const rotateY = (x - 0.5) * 9;
        const rotateX = (0.5 - y) * 9;

        link.style.transform =
          `perspective(1100px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

        link.style.setProperty("--shine-x", `${x * 100}%`);
        link.style.setProperty("--shine-y", `${y * 100}%`);

        if (image) {
          image.style.setProperty(
            "--image-x",
            `${(x - 0.5) * -12}px`
          );

          image.style.setProperty(
            "--image-y",
            `${(y - 0.5) * -12}px`
          );
        }
      });

      link.addEventListener("pointerleave", () => {
        link.style.transform = "";

        if (image) {
          image.style.setProperty("--image-x", "0px");
          image.style.setProperty("--image-y", "0px");
        }
      });
    });
  }
}



// 11. SMOOTH ANCHOR NAVIGATION

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const selector = link.getAttribute("href");
    const target = selector && document.querySelector(selector);

    if (!target) return;

    event.preventDefault();

    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start"
    });
  });
});

console.log("FORM Studio initialized.");

/* ========================================
   LIVING WALLPAPER — CURSOR LIGHT
======================================== */

const wallpaper = document.querySelector(".living-wallpaper");

if (
  wallpaper &&
  !prefersReducedMotion &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches
) {
  let wallpaperFrame = false;
  let wallX = 50;
  let wallY = 45;

  document.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;

    wallX = event.clientX / window.innerWidth * 100;
    wallY = event.clientY / window.innerHeight * 100;

    if (wallpaperFrame) return;

    wallpaperFrame = true;

    requestAnimationFrame(() => {
      wallpaper.style.setProperty("--wall-x", `${wallX}%`);
      wallpaper.style.setProperty("--wall-y", `${wallY}%`);
      wallpaperFrame = false;
    });
  }, { passive: true });
}// BACK TO TOP

const backToTop = document.getElementById("backToTop");

if (backToTop) {
  const updateBackToTop = () => {
    backToTop.classList.toggle(
      "visible",
      window.scrollY > 400
    );
  };

  window.addEventListener("scroll", updateBackToTop, {
    passive: true
  });

  backToTop.addEventListener("click", (event) => {
    event.preventDefault();

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });

  updateBackToTop();
}
