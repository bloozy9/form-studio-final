'use strict';

/* =========================================
   BIG BRO — DATA
========================================= */

const RAW = [
  ['Ангарск','angarsk',[['Квартал 188, д. 17','filial-223']]],
  ['Брянск','bryansk',[['ул. Войстроченко, 5','filial-228'],['ул. Красноармейская, 170Б','filial-227']]],
  ['Волгоград','volgograd',[['Р.-Крестьянская, 22','raboche-krestyanskaya-22'],['пр-т Ленина, 10','lenina-10'],['ул. Пархоменко, 5','parkhomenko-5']]],
  ['Волжский','volzhskiy',[['ул. Мира, 79','filial-232']]],
  ['Вологда','vologda',[['ул. Гагарина, 41','filial-234'],['ул. Планерная, 18','filial-233']]],
  ['Грозный','grozniy',[['просп. Кадырова, 74/100','filial-235']]],
  ['Губкинский','gubkinskiy',[['13-й мкр., д. 104','filial-237']]],
  ['Екатеринбург','ekb',[['Уральская, 3','filial-274']]],
  ['Иваново','ivanovo',[['ул. Палехская, 11','filial-239']]],
  ['Ижевск','izhevsk',[['50 лет ВЛКСМ, д. 6','filial-242'],['пр. Калашникова, д. 17','filial-241'],['ул. Пастухова, д. 43','filial-240']]],
  ['Иркутск','irkutsk',[['ул. Депутатская, 15','filial-243']]],
  ['Кинель','kinel',[['ул. Ульяновская, д. 25А','filial-244']]],
  ['Киров','kirov',[['Московская улица, 133','filial-277']]],
  ['Комсомольск-на-Амуре','komsomolsk-na-amure',[['Севастопольская ул., 38','filial-279'],['ул. Калинина, 4','filial-278']]],
  ['Кострома','kostroma',[['пр. Текстильщиков, 29','filial-248']]],
  ['Москва','moskva',[['Ленинский пр-кт, д. 41/2','filial-251']]],
  ['Нефтеюганск','nefteyugansk',[['16а мкр., 76','filial-253']]],
  ['Пермь','perm',[['ул. Революции, д. 5','filial-254']]],
  ['Протвино','protvino',[['Северный проезд, д. 15','filial-255']]],
  ['Самара','samara2',[['ул. Ново-Садовая, 25','filial-280']]],
  ['Смоленск','smolensk',[['ул. Николаева, 32','filial-261']]],
  ['Ставрополь','stariy-oskol',[['ул. Дзержинского, д. 159','filial-262']]],
  ['Старый Оскол','oskol',[['ул. Ленина, д. 15а','']]],
  ['Сургут','surgut',[['ул. 30 лет Победы, д. 41','filial-264']]],
  ['Ташкент','tashkent',[['ул. Саид Барака, д. 3а','']]],
  ['Улан-Удэ','ulan-ude',[['ул. Ключевская, д. 54в','filial-270']]],
  ['Челябинск','chelyabinsk',[['ул. Свободы, д. 91с5','filial-271'],['проспект Ленина, 63','filial-272']]],
  ['Южно-Сахалинск','yuzhno-sahalinsk',[['ул. Амурская, д. 139','filial-273']]]
];

const CITIES = RAW.map(([name, host, list]) => {
  const site = `https://${host}.big-bro.pro/`;

  return {
    name,
    site,
    branches: list.map(([addr, path]) => ({
      addr,
      url: path ? `${site}filialy/${path}/` : site
    }))
  };
});

/* =========================================
   HELPERS
========================================= */

const $ = (selector, root = document) =>
  root.querySelector(selector);

const $$ = (selector, root = document) =>
  [...root.querySelectorAll(selector)];

const el = (tag, attrs = {}, text = '') => {
  const node = document.createElement(tag);

  Object.entries(attrs).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      node.setAttribute(key, String(value));
    }
  });

  if (text) node.textContent = text;

  return node;
};

const EXT = {
  target: '_blank',
  rel: 'noopener noreferrer'
};

const reduceMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

const norm = value =>
  String(value)
    .toLowerCase()
    .replace(/ё/g, 'е')
    .trim();

/* =========================================
   SCROLL LOCK
========================================= */

const locks = new Set();

function lock(name, enabled) {
  if (enabled) {
    locks.add(name);
  } else {
    locks.delete(name);
  }

  document.body.classList.toggle(
    'is-locked',
    locks.size > 0
  );
}

/* =========================================
   NAVIGATION
========================================= */

const nav = $('#nav');
const burger = $('#burger');
const menu = $('#menu');
const topBtn = $('#top-btn');

function setMenu(open) {
  if (!menu || !burger) return;

  const shouldOpen = Boolean(open);

  menu.classList.toggle('is-open', shouldOpen);

  burger.setAttribute(
    'aria-expanded',
    String(shouldOpen)
  );

  burger.setAttribute(
    'aria-label',
    shouldOpen ? 'Закрыть меню' : 'Открыть меню'
  );

  lock('menu', shouldOpen);
}

if (burger && menu) {
  burger.addEventListener('click', () => {
    setMenu(!menu.classList.contains('is-open'));
  });

  $$('a', menu).forEach(link => {
    link.addEventListener('click', () => setMenu(false));
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setMenu(false);
    }
  });

  // При переходе на десктоп закрываем мобильное меню.
  const desktopQuery = window.matchMedia('(min-width: 1101px)');

  desktopQuery.addEventListener('change', event => {
    if (event.matches) setMenu(false);
  });
}

function onScroll() {
  if (nav) {
    nav.classList.toggle('is-solid', window.scrollY > 40);
  }

  if (topBtn) {
    topBtn.classList.toggle('is-on', window.scrollY > 700);
  }
}

window.addEventListener('scroll', onScroll, {
  passive: true
});

onScroll();

if (topBtn) {
  topBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? 'auto' : 'smooth'
    });
  });
}

/* =========================================
   ACTIVE NAV LINK
========================================= */

const navLinks = $$('.nav__links a[href^="#"]');

const linksById = new Map(
  navLinks.map(link => [
    link.getAttribute('href').slice(1),
    link
  ])
);

if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      navLinks.forEach(link => {
        link.classList.remove('is-active');
      });

      const activeLink = linksById.get(entry.target.id);

      if (activeLink) {
        activeLink.classList.add('is-active');
      }
    });
  }, {
    rootMargin: '-45% 0px -50% 0px'
  });

  linksById.forEach((_, id) => {
    const section = document.getElementById(id);

    if (section) spy.observe(section);
  });
}

/* =========================================
   REVEAL ANIMATIONS
========================================= */

const reveals = $$('.reveal');

if ('IntersectionObserver' in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add('is-in');
      revealObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.12
  });

  reveals.forEach(item => {
    revealObserver.observe(item);
  });
} else {
  reveals.forEach(item => {
    item.classList.add('is-in');
  });
}

/* =========================================
   COUNTERS
========================================= */

const totals = {
  cities: CITIES.length,

  addresses: CITIES.reduce(
    (total, city) => total + city.branches.length,
    0
  )
};

$$('[data-count]').forEach(node => {
  const target = totals[node.dataset.count];

  if (target === undefined) return;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    node.textContent = target;
    return;
  }

  const counterObserver = new IntersectionObserver(entries => {
    const entry = entries[0];

    if (!entry.isIntersecting) return;

    counterObserver.disconnect();

    const duration = 1000;
    const start = performance.now();

    function animate(now) {
      const progress = Math.min(
        (now - start) / duration,
        1
      );

      const eased = 1 - Math.pow(1 - progress, 3);

      node.textContent = Math.round(target * eased);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    }

    requestAnimationFrame(animate);
  }, {
    threshold: 0.6
  });

  counterObserver.observe(node);
});
let globeScene = null;
let globeCamera = null;
let globeRenderer = null;
let globeGroup = null;
let globeMarkers = [];
let globeRaycaster = null;
let globePointer = null;
let globeDragging = false;
let globeMoved = false;
let globePointerStart = { x: 0, y: 0 };
let globeLastPointer = { x: 0, y: 0 };
let globeSelectedIndex = 0;
let globeCanvasElement = null;
/* =========================================
   CITY SELECTOR
========================================= */

const citiesBox = $('#cities');
const cardsBox = $('#cards');
const citySearch = $('#citySearch');

let currentCity = CITIES.findIndex(
  city => city.name === 'Москва'
);

if (currentCity < 0) currentCity = 0;

function showCity(index) {
  if (!citiesBox || !cardsBox) return;

  if (!CITIES[index]) return;

  currentCity = index;
  updateGlobeSelection(index);

  const city = CITIES[index];

  $$('.city', citiesBox).forEach(button => {
    button.setAttribute(
      'aria-selected',
      String(Number(button.dataset.i) === index)
    );
  });

  cardsBox.replaceChildren();

  cardsBox.append(
    el('h3', {
      class: 'cards__title'
    }, city.name)
  );

  city.branches.forEach((branch, branchIndex) => {
    const card = el('article', {
      class: 'card'
    });

    card.style.animationDelay =
      `${branchIndex * 70}ms`;

    const info = el('div');

    const label = el('small');

    const pin = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'svg'
    );

    pin.setAttribute('class', 'ico');

    const use = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'use'
    );

    use.setAttribute('href', '#i-pin');

    pin.append(use);

    label.append(pin, document.createTextNode('Адрес'));

    info.append(
      label,
      el('p', {}, branch.addr)
    );

    const actions = el('div', {
      class: 'card__act'
    });

    actions.append(
      el('a', {
        class: 'btn btn--sm',
        href: branch.url,
        ...EXT
      }, 'Открыть филиал'),

      el('a', {
        class: 'btn btn--sm btn--ghost',
        href: city.site,
        ...EXT
      }, 'Сайт города')
    );

    card.append(info, actions);

    cardsBox.append(card);
  });
}

function renderCities(query = '') {
  if (!citiesBox) return -1;

  const search = norm(query);

  citiesBox.replaceChildren();

  let firstMatch = -1;

  CITIES.forEach((city, index) => {
    const cityMatches = norm(city.name).includes(search);

    const addressMatches = city.branches.some(branch =>
      norm(branch.addr).includes(search)
    );

    if (search && !cityMatches && !addressMatches) {
      return;
    }

    if (firstMatch < 0) {
      firstMatch = index;
    }

    const button = el('button', {
      class: 'city',
      role: 'tab',
      type: 'button',
      'aria-selected': String(index === currentCity),
      'data-i': index
    }, city.name);

    button.append(
      el('span', {}, city.branches.length)
    );

    button.addEventListener('click', () => {
      showCity(index);
    });

    citiesBox.append(button);
  });

  if (firstMatch < 0) {
    citiesBox.append(
      el('p', {
        class: 'empty'
      }, 'Ничего не найдено. Проверьте название города или улицу.')
    );
  }

  return firstMatch;
}

if (citiesBox && cardsBox) {
  renderCities();
  showCity(currentCity);
}

if (citySearch) {
  citySearch.addEventListener('input', () => {
    const firstMatch = renderCities(citySearch.value);

    const currentIsVisible = $$('.city', citiesBox).some(
      button => Number(button.dataset.i) === currentCity
    );

    if (firstMatch >= 0 && !currentIsVisible) {
      showCity(firstMatch);
    }
  });
}

/* =========================================
   BOOKING DIALOG
========================================= */

const bookingDialog = $('#booking');
const bookingSearch = $('#bkSearch');
const bookingList = $('#bkList');

function renderBooking(query = '') {
  if (!bookingList) return;

  const search = norm(query);

  bookingList.replaceChildren();

  const found = CITIES.filter(city => {
    if (!search) return true;

    return (
      norm(city.name).includes(search) ||
      city.branches.some(branch =>
        norm(branch.addr).includes(search)
      )
    );
  });

  if (!found.length) {
    bookingList.append(
      el('p', {
        class: 'empty'
      }, 'Ничего не найдено. Проверьте название города или улицу.')
    );

    return;
  }

  found.forEach(city => {
    const row = el('div', {
      class: 'bk'
    });

    const heading = el('h3');

    heading.append(
      el('a', {
        href: city.site,
        ...EXT
      }, city.name)
    );

    row.append(heading);

    city.branches.forEach(branch => {
      row.append(
        el('a', {
          class: 'addr',
          href: branch.url,
          ...EXT
        }, branch.addr)
      );
    });

    bookingList.append(row);
  });
}

function openBooking() {
  if (!bookingDialog || typeof bookingDialog.showModal !== 'function') {
    return;
  }

  setMenu(false);

  if (bookingSearch) {
    bookingSearch.value = '';
  }

  renderBooking();

  bookingDialog.showModal();
  lock('booking', true);

  if (bookingSearch) {
    bookingSearch.focus();
  }
}

$$('[data-book]').forEach(button => {
  button.addEventListener('click', openBooking);
});

if (bookingSearch) {
  bookingSearch.addEventListener('input', () => {
    renderBooking(bookingSearch.value);
  });
}

/* =========================================
   GALLERY LIGHTBOX
========================================= */

const lightbox = $('#lightbox');
const lightboxImage = $('#lbImg');
const lightboxPlaceholder = $('#lbPh');
const lightboxCaption = $('#lbCap');

function openLightbox(tile) {
  if (!lightbox || typeof lightbox.showModal !== 'function') {
    return;
  }

  const photo = $('img', tile);

  if (photo && lightboxImage && lightboxPlaceholder) {
    lightboxPlaceholder.hidden = true;
    lightboxImage.hidden = false;

    lightboxImage.src =
      photo.currentSrc || photo.src;

    lightboxImage.alt =
      photo.alt || tile.dataset.cap || '';
  } else if (lightboxImage && lightboxPlaceholder) {
    lightboxImage.hidden = true;
    lightboxImage.removeAttribute('src');

    lightboxPlaceholder.hidden = false;

    const styleClass = [...tile.classList].filter(className =>
      /^g--(gold|bone|dark)$/.test(className)
    );

    lightboxPlaceholder.className = [
      'lightbox__ph',
      ...styleClass
    ].join(' ');

    lightboxPlaceholder.replaceChildren();

    const artwork = $('.g__art', tile);
    const svg = artwork ? $('svg', artwork) : null;

    if (svg) {
      lightboxPlaceholder.append(svg.cloneNode(true));
    }
  }

  if (lightboxCaption) {
    lightboxCaption.textContent =
      tile.dataset.cap || '';
  }

  lightbox.showModal();
  lock('lightbox', true);
}

$$('.g').forEach(tile => {
  tile.addEventListener('click', () => {
    openLightbox(tile);
  });
});

/* =========================================
   DIALOG CLOSE / BACKDROP
========================================= */

$$('dialog').forEach(dialog => {
  const name = dialog.id || 'dialog';

  $$('[data-close]', dialog).forEach(button => {
    button.addEventListener('click', () => {
      dialog.close();
    });
  });

  dialog.addEventListener('close', () => {
    lock(name, false);
  });

  dialog.addEventListener('cancel', () => {
    lock(name, false);
  });

  dialog.addEventListener('click', event => {
    // Закрытие при клике именно по фону диалога.
    if (event.target !== dialog) return;

    const rect = dialog.getBoundingClientRect();

    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;

    if (!inside) {
      dialog.close();
    }
  });
});

/* =========================================
   SAFETY CHECK
========================================= */

document.documentElement.classList.add('js-ready');

console.info(
  `BIG BRO concept initialized: ${CITIES.length} cities, ${totals.addresses} addresses.`
);

/* =========================================
   BIG BRO — INTERACTIVE 3D GLOBE
========================================= */

const GLOBE_COORDS = [
  [52.54, 103.89],   // Ангарск
  [53.25, 34.37],    // Брянск
  [48.71, 44.51],    // Волгоград
  [48.79, 44.77],    // Волжский
  [59.22, 39.89],    // Вологда
  [43.32, 45.69],    // Грозный
  [64.43, 76.50],    // Губкинский
  [56.84, 60.61],    // Екатеринбург
  [57.00, 40.97],    // Иваново
  [56.85, 53.20],    // Ижевск
  [52.29, 104.28],   // Иркутск
  [53.23, 50.62],    // Кинель
  [58.60, 49.66],    // Киров
  [50.55, 137.00],   // Комсомольск-на-Амуре
  [57.77, 40.93],    // Кострома
  [55.75, 37.62],    // Москва
  [61.10, 72.60],    // Нефтеюганск
  [58.01, 56.25],    // Пермь
  [54.87, 37.22],    // Протвино
  [53.20, 50.10],    // Самара
  [54.78, 32.04],    // Смоленск
  [45.04, 41.97],    // Ставрополь
  [51.30, 37.84],    // Старый Оскол
  [61.25, 73.40],    // Сургут
  [41.31, 69.28],    // Ташкент
  [51.83, 107.58],   // Улан-Удэ
  [55.16, 61.40],    // Челябинск
  [46.96, 142.74]    // Южно-Сахалинск
];



function updateGlobeSelection(index) {
  globeSelectedIndex = index;

  globeMarkers.forEach((marker, markerIndex) => {
    const active = markerIndex === index;
    const scale = active ? 1.8 : 1;

    marker.scale.setScalar(scale);

    marker.material.color.setHex(
      active ? 0xffd078 : 0xe0a53a
    );
  });

  const selected = $('#globeSelected');

  if (selected && CITIES[index]) {
    selected.replaceChildren();

    const label = el('span', {}, 'ВЫБРАН ГОРОД');

    const name = el('strong', {}, CITIES[index].name);

    const count = el(
      'small',
      {},
      `${CITIES[index].branches.length} филиал(а)`
    );

    selected.append(label, name, count);
  }
}

function loadThreeJS() {
  return new Promise((resolve, reject) => {
    if (window.THREE) {
      resolve(window.THREE);
      return;
    }

    const script = document.createElement('script');

    script.src =
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';

    script.onload = () => resolve(window.THREE);
    script.onerror = reject;

    document.head.append(script);
  });
}

function initGlobe(THREE) {
  const container = $('#globeCanvas');
  const wrapper = $('#globe');

  if (!container || !wrapper) return;

  const width = container.clientWidth || 600;
  const height = container.clientHeight || 430;

  globeScene = new THREE.Scene();

  globeCamera = new THREE.PerspectiveCamera(
    38,
    width / height,
    0.1,
    100
  );

  globeCamera.position.set(0, 0, 4.5);

  globeRenderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
  });

  globeRenderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 2)
  );

  globeRenderer.setSize(width, height);

  container.replaceChildren(globeRenderer.domElement);

  globeCanvasElement = globeRenderer.domElement;

  globeGroup = new THREE.Group();
  globeScene.add(globeGroup);

  globeScene.add(
    new THREE.AmbientLight(0xffffff, 1.5)
  );

  const light = new THREE.DirectionalLight(
    0xffffff,
    1.8
  );

  light.position.set(3, 2, 4);
  globeScene.add(light);

  const earthGeometry = new THREE.SphereGeometry(
    1.4,
    64,
    64
  );

  const earthMaterial = new THREE.MeshPhongMaterial({
    color: 0x999999,
    shininess: 12
  });

  const earth = new THREE.Mesh(
    earthGeometry,
    earthMaterial
  );

  globeGroup.add(earth);

  // Текстура Земли
  new THREE.TextureLoader().load(
    'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg',
    texture => {
      earthMaterial.map = texture;
      earthMaterial.color.setHex(0xffffff);
      earthMaterial.needsUpdate = true;

      const loader = $('.globe__loader');

      if (loader) loader.remove();
    },
    undefined,
    () => {
      const loader = $('.globe__loader');

      if (loader) {
        loader.textContent = 'BIG BRO WORLDWIDE';
      }
    }
  );

  // Лёгкая атмосфера
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.43, 64, 64),
    new THREE.MeshBasicMaterial({
      color: 0xe0a53a,
      transparent: true,
      opacity: 0.07,
      side: THREE.BackSide
    })
  );

  globeGroup.add(atmosphere);

  // Маркеры городов
  const markerGeometry = new THREE.SphereGeometry(
    0.027,
    16,
    16
  );

  CITIES.forEach((city, index) => {
    const [latitude, longitude] = GLOBE_COORDS[index];

    const lat = latitude * Math.PI / 180;
    const lon = longitude * Math.PI / 180;

    const radius = 1.425;

    const markerMaterial = new THREE.MeshBasicMaterial({
      color: 0xe0a53a
    });

    const marker = new THREE.Mesh(
      markerGeometry,
      markerMaterial
    );

    marker.position.set(
      radius * Math.cos(lat) * Math.sin(lon),
      radius * Math.sin(lat),
      radius * Math.cos(lat) * Math.cos(lon)
    );

    marker.userData.cityIndex = index;

    globeGroup.add(marker);
    globeMarkers.push(marker);
  });

  globeRaycaster = new THREE.Raycaster();
  globePointer = new THREE.Vector2();

  updateGlobeSelection(globeSelectedIndex);

  // Вращение мышью и пальцем
  globeCanvasElement.addEventListener(
    'pointerdown',
    event => {
      globeDragging = true;
      globeMoved = false;

      globePointerStart = {
        x: event.clientX,
        y: event.clientY
      };

      globeLastPointer = {
        x: event.clientX,
        y: event.clientY
      };

      globeCanvasElement.setPointerCapture(event.pointerId);
    }
  );

  globeCanvasElement.addEventListener(
    'pointermove',
    event => {
      if (!globeDragging) return;

      const dx = event.clientX - globeLastPointer.x;
      const dy = event.clientY - globeLastPointer.y;

      if (
        Math.abs(event.clientX - globePointerStart.x) > 5 ||
        Math.abs(event.clientY - globePointerStart.y) > 5
      ) {
        globeMoved = true;
      }

      globeGroup.rotation.y += dx * 0.005;
      globeGroup.rotation.x += dy * 0.005;

      globeGroup.rotation.x = Math.max(
        -1.2,
        Math.min(1.2, globeGroup.rotation.x)
      );

      globeLastPointer = {
        x: event.clientX,
        y: event.clientY
      };
    }
  );

  globeCanvasElement.addEventListener(
    'pointerup',
    event => {
      if (!globeDragging) return;

      globeDragging = false;

      if (globeMoved) return;

      const rect = globeCanvasElement.getBoundingClientRect();

      globePointer.x =
        ((event.clientX - rect.left) / rect.width) * 2 - 1;

      globePointer.y =
        -((event.clientY - rect.top) / rect.height) * 2 + 1;

      globeRaycaster.setFromCamera(
        globePointer,
        globeCamera
      );

      const hits = globeRaycaster.intersectObjects(
        globeMarkers
      );

      if (hits.length) {
        const index = hits[0].object.userData.cityIndex;

        showCity(index);

        const cityButton = $(
          `.city[data-i="${index}"]`,
          citiesBox
        );

        if (cityButton) {
          cityButton.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'nearest'
          });
        }
      }
    }
  );

  // Адаптация размера
  const resizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth;
    const h = container.clientHeight;

    if (!w || !h) return;

    globeCamera.aspect = w / h;
    globeCamera.updateProjectionMatrix();

    globeRenderer.setSize(w, h);
  });

  resizeObserver.observe(container);

  // Анимация
  function animate() {
    requestAnimationFrame(animate);

    if (!globeDragging && !reduceMotion) {
      globeGroup.rotation.y += 0.0008;
    }

    globeRenderer.render(
      globeScene,
      globeCamera
    );
  }

  animate();
}

loadThreeJS()
  .then(initGlobe)
  .catch(() => {
    const loader = $('.globe__loader');

    if (loader) {
      loader.textContent =
        'Не удалось загрузить 3D-глобус. Проверьте подключение к интернету.';
    }
  });

updateGlobeSelection(globeSelectedIndex);