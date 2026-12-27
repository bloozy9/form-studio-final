
/* =================================
   BLACKLINE — MAIN SCRIPT
================================= */

/* LOADER */

const loader = document.getElementById("loader");

window.addEventListener("load", () => {
  setTimeout(() => {
    loader.classList.add("hidden");
  }, 500);
});

setTimeout(() => {
  loader.classList.add("hidden");
}, 2500);


/* ELEMENTS */

const body = document.body;
const menuScreen = document.getElementById("menuScreen");
const menuToggle = document.getElementById("menuToggle");
const menuClose = document.getElementById("menuClose");
const sidePanel = document.getElementById("sidePanel");
const panelBackdrop = document.getElementById("panelBackdrop");
const panelClose = document.getElementById("panelClose");
const panelNumber = document.getElementById("panelNumber");


/* MENU */

function openMenu() {
  closePanel();
  menuScreen.classList.add("active");
  body.classList.add("locked");
}

function closeMenu() {
  menuScreen.classList.remove("active");
  if (!sidePanel.classList.contains("active")) {
    body.classList.remove("locked");
  }
}

menuToggle.addEventListener("click", openMenu);
menuClose.addEventListener("click", closeMenu);


/* SIDE PANELS */

const panels = {
  about: {
    element: "aboutPanel",
    title: "01 / О НАС"
  },
  styles: {
    element: "stylesPanel",
    title: "02 / СТИЛИ"
  },
  services: {
    element: "servicesPanel",
    title: "03 / УСЛУГИ И ЦЕНЫ"
  },
  masters: {
    element: "mastersPanel",
    title: "04 / МАСТЕРА"
  },
  gallery: {
    element: "galleryPanel",
    title: "05 / ГАЛЕРЕЯ"
  },
  contacts: {
    element: "contactsPanel",
    title: "06 / КОНТАКТЫ"
  },
  booking: {
    element: "bookingPanel",
    title: "07 / ЗАПИСЬ"
  }
};

function openPanel(name) {
  const panel = panels[name];

  if (!panel) return;

  closeMenu();

  document.querySelectorAll(".panel-section").forEach(section => {
    section.classList.remove("active");
  });

  document.getElementById(panel.element).classList.add("active");
  if(name==="booking"){drawTimes();updateRecap()}
  panelNumber.textContent = panel.title;

  sidePanel.classList.add("active");
  panelBackdrop.classList.add("active");
  body.classList.add("locked");

  document.querySelector(".panel-content").scrollTop = 0;
}

function closePanel() {
  sidePanel.classList.remove("active");
  panelBackdrop.classList.remove("active");

  if (!menuScreen.classList.contains("active")) {
    body.classList.remove("locked");
  }
}

document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", () => {
    openPanel(button.dataset.open);
  });
});

panelClose.addEventListener("click", closePanel);
panelBackdrop.addEventListener("click", closePanel);


/* HOME BUTTON */

document.getElementById("homeButton").addEventListener("click", event => {
  event.preventDefault();

  closeMenu();
  closePanel();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});


/* CLOSE WITH ESCAPE */

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeMenu();
    closePanel();
    closeImageModal();
  }
});


/* STYLE SELECTOR */

const styles = [
  {
    name: "FADE",
    image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=1200&q=85",
    description: "Плавный переход длины по бокам. Чёткий, аккуратный и универсальный образ."
  },
  {
    name: "CROP",
    image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1200&q=85",
    description: "Короткая текстурная стрижка с выразительной формой. Минимум лишнего, максимум характера."
  },
  {
    name: "CLASSIC",
    image: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=1200&q=85",
    description: "Классическая мужская форма. Сдержанный стиль, который всегда остаётся актуальным."
  },
  {
    name: "FLOW",
    image: "https://images.unsplash.com/photo-1517832606299-7ae9b720a186?auto=format&fit=crop&w=1200&q=85",
    description: "Больше длины, естественная текстура и свободная укладка. Для тех, кто любит движение."
  }
];

const styleImage = document.getElementById("styleImage");
const styleName = document.getElementById("styleName");
const styleDescription = document.getElementById("styleDescription");
const styleCounter = document.getElementById("styleCounter");

document.querySelectorAll(".style-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    const index = Number(tab.dataset.style);
    const style = styles[index];

    if (!style) return;

    document.querySelectorAll(".style-tab").forEach(item => {
      item.classList.remove("active");
    });

    tab.classList.add("active");

    styleImage.style.opacity = "0";

    setTimeout(() => {
      styleImage.src = style.image;
      styleName.textContent = style.name;
      styleDescription.textContent = style.description;
      styleCounter.textContent = `0${index + 1} / 04`;

      styleImage.style.opacity = "1";
      styleImage.style.animation = "none";
      void styleImage.offsetWidth;
      styleImage.style.animation = "imageReveal .5s both";
    }, 180);
  });
});


/* MASTER SLIDER */

const masters = [
  {
    name: "АЛЕКСАНДР",
    role: "ТОП-МАСТЕР",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1000&q=85",
    description: "Специализируется на современных мужских стрижках и чётких формах."
  },
  {
    name: "МАКСИМ",
    role: "БАРБЕР",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=85",
    description: "Любит классические формы, точные переходы и внимание к деталям."
  },
  {
    name: "ДАНИИЛ",
    role: "БАРБЕР",
    image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=1000&q=85",
    description: "Помогает подобрать современный образ с учётом особенностей внешности."
  }
];

let currentMaster = 0;

const masterImage = document.getElementById("masterImage");
const masterName = document.getElementById("masterName");
const masterRole = document.getElementById("masterRole");
const masterDescription = document.getElementById("masterDescription");
const masterCounter = document.getElementById("masterCounter");

function showMaster(index) {
  currentMaster = (index + masters.length) % masters.length;

  const master = masters[currentMaster];

  masterImage.style.opacity = "0";

  setTimeout(() => {
    masterImage.src = master.image;
    masterName.textContent = master.name;
    masterRole.textContent = master.role;
    masterDescription.textContent = master.description;
    masterCounter.textContent = `0${currentMaster + 1} / 0${masters.length}`;
    masterImage.style.opacity = "1";
  }, 180);

  document.getElementById("bookingMaster").value =
    master.name.charAt(0) + master.name.slice(1).toLowerCase();
}

document.getElementById("masterPrev").addEventListener("click", () => {
  showMaster(currentMaster - 1);
});

document.getElementById("masterNext").addEventListener("click", () => {
  showMaster(currentMaster + 1);
});


/* SERVICE → BOOKING */

const bookingService = document.getElementById("bookingService");

document.querySelectorAll(".price-item").forEach(item => {
  item.addEventListener("click", () => {
    bookingService.value = item.dataset.service;
    openPanel("booking");
  });
});


/* GALLERY AND IMAGE MODAL */

const imageModal = document.getElementById("imageModal");
const modalImage = document.getElementById("modalImage");
const imageModalClose = document.getElementById("imageModalClose");

function openImageModal(source, alt = "Фотография BLACKLINE") {
  modalImage.src = source;
  modalImage.alt = alt;
  imageModal.classList.add("active");
  body.classList.add("locked");
}

function closeImageModal() {
  imageModal.classList.remove("active");

  if (
    !sidePanel.classList.contains("active") &&
    !menuScreen.classList.contains("active")
  ) {
    body.classList.remove("locked");
  }
}

document.querySelectorAll(".gallery-item").forEach(item => {
  item.addEventListener("click", () => {
    const image = item.querySelector("img");
    openImageModal(image.src, image.alt);
  });
});

document.querySelectorAll(".transformation-card").forEach(card => {
  card.addEventListener("click", () => {
    const image = card.querySelector("img");
    openImageModal(card.dataset.image, image.alt);
  });
});

imageModalClose.addEventListener("click", closeImageModal);

imageModal.addEventListener("click", event => {
  if (event.target === imageModal) {
    closeImageModal();
  }
});


/* BOOKING DATE: NO PAST DATES */

const bookingDate = document.getElementById("bookingDate");

const today = new Date();
const localToday = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");

bookingDate.min = localToday;


/* PHONE MASK */

const phoneInput = document.getElementById("bookingPhone");

phoneInput.addEventListener("input", () => {
  let digits = phoneInput.value.replace(/\D/g, "");

  if (digits.startsWith("8")) {
    digits = "7" + digits.slice(1);
  }

  if (!digits.startsWith("7") && digits.length > 0) {
    digits = "7" + digits;
  }

  digits = digits.slice(0, 11);

  let result = "+7";

  if (digits.length > 1) {
    result += " (" + digits.slice(1, 4);
  }

  if (digits.length >= 4) {
    result += ")";
  }

  if (digits.length > 4) {
    result += " " + digits.slice(4, 7);
  }

  if (digits.length > 7) {
    result += "-" + digits.slice(7, 9);
  }

  if (digits.length > 9) {
    result += "-" + digits.slice(9, 11);
  }

  phoneInput.value = result;
});


/* BOOKING FORM */

const bookingForm = document.getElementById("bookingForm");
const formMessage = document.getElementById("formMessage");

bookingForm.addEventListener("submit", event => {
  event.preventDefault();

  const formData = new FormData(bookingForm);
  if(!available(formData.get("time"))){drawTimes();formMessage.textContent="Выбери будущее время.";return;}

  const name = formData.get("name").trim();
  const phone = formData.get("phone");
  const service = formData.get("service");
  const master = formData.get("master");
  const date = formData.get("date");

  const phoneDigits = phone.replace(/\D/g, "");

  if (phoneDigits.length !== 11) {
    formMessage.textContent = "Проверь номер телефона — нужно 11 цифр.";
    return;
  }

  if (!service || !date) {
    formMessage.textContent = "Заполни все обязательные поля.";
    return;
  }

  const dateParts = date.split("-");
  const formattedDate = `${dateParts[2]}.${dateParts[1]}.${dateParts[0]}`;

  formMessage.textContent =
    `Спасибо, ${name}! Демозапись создана: ${service}, ${formattedDate} в ${formData.get("time")}. Мастер: ${master}. Для реальной записи нужно подключить отправку заявки.`;

  bookingForm.querySelector(".submit-button").textContent = "ЗАЯВКА ПОДГОТОВЛЕНА ✓";
});


/* SCROLL REVEAL */

const revealElements = document.querySelectorAll(
  ".intro-layout, .intro-bottom, .feature-content, .transformation-heading, .transformation-card, .quote-section p"
);

revealElements.forEach(element => {
  element.classList.add("reveal-on-scroll");
});

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12
});

revealElements.forEach(element => {
  revealObserver.observe(element);
});


/* SUBTLE POINTER EFFECT ON BUTTONS */

document.querySelectorAll(".primary-button, .outline-button").forEach(button => {
  button.addEventListener("pointermove", event => {
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    button.style.setProperty("--mouse-x", `${x}px`);
    button.style.setProperty("--mouse-y", `${y}px`);
  });
});

/* END BLACKLINE */

const timeGrid=document.querySelector('#times div');
const bookingRecap=document.querySelector('#bookingRecap');
const bookingMaster=document.querySelector('#bookingMaster');
const slots=['10:00','11:30','13:00','14:30','16:00','17:30','19:00','20:30'];
function available(time){
 return slots.includes(time)&&new Date(bookingDate.value+'T'+time)>new Date();
}
function drawTimes(){
 const prev=bookingForm.elements.time?.value;
 timeGrid.innerHTML=slots.map(time=>'<label><input type="radio" name="time" value="'+time+'" required '+(!available(time)?'disabled':time===prev?'checked':'')+'><span>'+time+'</span></label>').join('');
 if(!slots.some(available))timeGrid.insertAdjacentHTML('beforeend','<small>'+(bookingDate.value?'Выбери другую дату — на сегодня время закончилось.':'Сначала выбери дату.')+'</small>');
}
function updateRecap(){
 const item=[...document.querySelectorAll('.price-item')].find(el=>el.dataset.service===bookingService.value);
 bookingRecap.textContent=[item&&bookingService.value+' · '+item.querySelector('b').textContent,bookingMaster.value,bookingDate.value.split('-').reverse().join('.'),bookingForm.elements.time?.value].filter(Boolean).join(' / ');
 formMessage.textContent='';
 bookingForm.querySelector('.submit-button').textContent='ПРОВЕРИТЬ ЗАПИСЬ ↗';
}
bookingDate.addEventListener('input',drawTimes);
bookingForm.addEventListener('input',updateRecap);
drawTimes();
