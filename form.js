// 5. PRICE CALCULATOR

const priceElement = document.getElementById("calcPrice");
const pageCountElement = document.getElementById("pagesCount");
const pagesMinus = document.getElementById("pagesMinus");
const pagesPlus = document.getElementById("pagesPlus");

let pageCount = 1;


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
    "Здравствуйте! Хочу обсудить проект.",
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
    url: "./BIG%20BRO/index.html"
  }
};


activateProcessStep(0);
const $=s=>document.querySelector(s);
const menu=$('#menuToggle'), nav=$('nav');
function toggle(open){
 menu.setAttribute('aria-expanded',open);
 menu.textContent=open?'Закрыть':'Меню';
 nav.classList.toggle('open',open);
}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false)});
Object.assign(cases,{
 atelier:{title:'ATELIER 01',category:'Architecture / Web design',url:'./ATELIER-01/index.html',description:'Портфолио архитектурного бюро. Полноэкранные фотографии сменяются чертежами и интерактивным макетом.',details:[['Задача','Показать пространство в деталях'],['Фокус','Галерея и 3D-макет']]},
 obsidian:{title:'OBSIDIAN',category:'Detailing / Web design',url:'./OBSIDIAN/index.html',description:'Сайт детейлинг-студии. Посетитель знакомится с видами защиты кузова и выбирает комплекс работ для своего автомобиля.',details:[['Задача','Объяснить различия услуг'],['Фокус','Фотографии и подбор ухода']]}
});
const modal=$('dialog');
document.querySelectorAll('[data-open-case]').forEach(btn=>btn.onclick=()=>{
 const c=cases[btn.dataset.openCase];
 $('#caseTitle').textContent=c.title;
 $('#caseCategory').textContent=c.category;
 $('#caseDescription').textContent=c.description;
 $('#caseVisit').href=c.url;
 $('#caseDetails').replaceChildren(...c.details.map(([k,v])=>{
 const row=document.createElement('p'); row.textContent=k+' — '+v;return row
 }));
 modal.showModal();
});
$('.close').onclick=()=>modal.close();
modal.onclick=e=>{const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()};
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 document.querySelectorAll('article').forEach(x=>x.hidden=b.dataset.filter!=='all'&&x.dataset.category!==b.dataset.filter);
});
const motion=matchMedia('(prefers-reduced-motion: reduce)');
if(!motion.matches&&'IntersectionObserver' in window){
 const io=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.add('in');io.unobserve(target)}
 }));
 document.querySelectorAll('h2,.cover,details,.calculator-layout,.demo').forEach(x=>io.observe(x));
}
const canvas=$('canvas');
if(canvas){
 const clock=()=>$('time').textContent=new Date().toLocaleTimeString('ru-RU');
 clock();setInterval(clock,1000);
 // A twisted loop built from elliptical glass fins in depth order
 const ctx=canvas.getContext('2d');
 const {sin,cos,PI}=Math;
 function point(u,v){
  const r=330+55*cos(3*u+.8), twist=1.5*u+.4;
  const a=185*cos(v), b=87*sin(v);
  const d=r+a*cos(twist)-b*sin(twist);
  const z=150*sin(3*u+.8)+a*sin(twist)+b*cos(twist);
  return [560+d*cos(u),555+d*sin(u)*.86-z*.51,z*.86+d*sin(u)*.51];
 }
 function draw(){
  const rings=Array.from({length:220},(_,i)=>{
   const u=2*PI*i/220;
   const pts=Array.from({length:48},(_,k)=>point(u,k*PI/24));
   return {pts,z:(pts[0][2]+pts[24][2])/2,u}
  }).sort((a,b)=>a.z-b.z);
  for(const {pts,z,u} of rings){
   const [x,y]=pts[0], [X,Y]=pts[24];
   const g=ctx.createLinearGradient(x,y,X,Y);
   const light=.5+.5*cos(u*3+.4);
   ['#d6f5ff','#618aff','#2345ed','#081455','#05092b','#203bd4','#88ccff'].forEach((c,i)=>g.addColorStop([0,.09,.28,.51,.73,.92,1][i],c));
   ctx.beginPath();pts.forEach(p=>ctx.lineTo(p[0],p[1]));ctx.closePath();
   ctx.globalAlpha=.86;ctx.fillStyle=g;ctx.fill();
   ctx.globalAlpha=Math.max(.04,.31-z*.0006);ctx.fillStyle='#02051c';ctx.fill();
   ctx.globalAlpha=.28+light*.53;ctx.lineWidth=1.55;ctx.strokeStyle=g;ctx.stroke();
  }
 }
 if(ctx)draw();
 const art=$('.art');
 $('#home').onpointermove=e=>{
  if(!motion.matches&&e.pointerType==='mouse')art.style.transform='perspective(1000px) rotateY('+((e.clientX/innerWidth-.5)*32)+'deg) rotateX('+((.5-e.clientY/innerHeight)*32)+'deg)';
 };
}
