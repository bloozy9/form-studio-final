// 5. PRICE CALCULATOR

const priceElement = document.getElementById("calcPrice");
const pageCountElement = document.getElementById("pagesCount");
const pagesMinus = document.getElementById("pagesMinus");
const pagesPlus = document.getElementById("pagesPlus");

let pageCount=1;
const basePrices={page:7000,calc:8000,form:5000,gift:12000,notice:7000,"visit":5000,"landing":9000,"business":17000,"shop":25000,"custom":30000,"bot":4000,"booking":7000,"catalog":9000,"admin":12000,"auto":4000,"report":7000,"crm":10000,"chain":18000,"sheets":5000,"schedule":12000,"complex":30000};
const typeNames={page:"Новая страница услуги",calc:"Калькулятор стоимости",form:"Форма заявки",gift:"Электронные сертификаты",notice:"Подтверждения и памятки","visit":"Сайт-визитка","landing":"Лендинг","business":"Сайт компании","shop":"Интернет-магазин","custom":"Сайт с 3D","bot":"Бот для заявок","booking":"Бот для записи","catalog":"Бот с каталогом","admin":"Бот с админ-панелью","auto":"Передача заявок","report":"Автоматические отчёты","crm":"Подключение CRM","chain":"Автоматизация бизнес-процессов","sheets":"Интеграция с таблицами","schedule":"Автоматизация записи","complex":"Комплексная автоматизация"};
const extraPrices={animation:2000,catalog:5000,booking:2500};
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
  const catalog = document.querySelector('.calc-extras input[value="catalog"]');
  if(catalog){
    const bundled=type==='shop';
    catalog.disabled=bundled;
    if(bundled)catalog.checked=false;
    catalog.parentElement.querySelector('.rate').textContent=bundled?'Входит в цену':'+ '+rubles(extraPrices.catalog);
  }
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

  const box=document.getElementById('breakdown');
  if(box){
    const rows=[[typeNames[type],basePrices[type]]];
    if(pageCount>1)rows.push(['Доп. страницы × '+(pageCount-1),2000*(pageCount-1)]);
    for(const input of getSelectedExtras())rows.push([input.parentElement.querySelector('span').textContent,extraPrices[input.value]]);
    const deposit=Math.round(total*.3);
    rows.push(['При старте · 30%',deposit],['После сдачи · 70%',total-deposit]);
    box.replaceChildren(...rows.map(([label,value])=>{
      const row=document.createElement('div'),amount=document.createElement('b');
      amount.textContent=rubles(value);row.append(label,amount);return row
    }));
  }
  return total;
}

function updatePages(value) {
  pageCount = Math.max(1, Math.min(20, value));

  if (pageCountElement) {
    pageCountElement.textContent = pageCount-1;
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

function rubles(n){return n.toLocaleString('ru-RU')+' ₽'}
document.querySelectorAll('.calc-option input,.calc-extras input').forEach(input=>{
 const label=document.createElement('span');
 label.className='rate';
 label.textContent=input.type==='radio'?rubles(basePrices[input.value]):'+ '+rubles(extraPrices[input.value]);
 input.parentElement.append(label);
});
let attachQuote=false;
function briefQuote(){
 if(!attachQuote||document.getElementById('requestType').value!==typeNames[getSelectedType()])return [];
 const options=getSelectedExtras().map(input=>input.parentElement.querySelector('span').textContent);
 return [...(pageCount>1?['Доп. страниц — '+(pageCount-1)]:[]),...(options.length?['Дополнительно — '+options.join(', ')]:[]),'Оценка — от '+priceElement.textContent.replace(/^от /,'')];
}
function syncType(){
 const select=document.getElementById('requestType');
 if(select){select.value=typeNames[getSelectedType()];select.dispatchEvent(new Event('change'))}
}
document.getElementById('briefLink')?.addEventListener('click',()=>{attachQuote=true;syncType()});
document.querySelectorAll('[data-plan]').forEach(link=>link.onclick=()=>{
 const input=document.querySelector('input[name="siteType"][value="'+link.dataset.plan+'"]');
 input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}));
});
document.querySelectorAll('[name="siteType"]').forEach(input=>input.addEventListener('change',syncType));
updatePages(1);


if(priceElement){
 const radios=[...document.querySelectorAll('[name="siteType"]')];
 const tabs=[...document.querySelectorAll('[data-group]')];
 function choose(radio){
   const group=radio.closest('label').dataset.category;
   tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.group===group)));
   radios.forEach(r=>r.closest('label').hidden=r.closest('label').dataset.category!==group);
   document.getElementById('webExtras').hidden=group!=='web';
   document.querySelectorAll('.calc-extras input').forEach(el=>el.checked=false);
   radio.checked=true;updatePages(1);syncType();
   history.replaceState(null,'','?service='+radio.value+location.hash);
 }
 tabs.forEach(t=>t.onclick=()=>choose(radios.find(r=>r.closest('label').dataset.category===t.dataset.group)));
 const param=new URLSearchParams(location.search).get('service');
 choose(radios.find(r=>r.value===param)||radios.find(r=>r.value==="notice"));
 radios.forEach(r=>r.addEventListener('change',()=>history.replaceState(null,'','?service='+r.value+location.hash)));
}
// 6. TELEGRAM ESTIMATE

const estimateButton = document.getElementById("useEstimate");

estimateButton?.addEventListener("click", () => {
  const extras = getSelectedExtras().map(input => {
    return input.parentElement.querySelector('span').textContent.trim();
  });

  const price = calculatePrice();

  const message = [
    "Здравствуйте! Хочу обсудить проект.",
    "",
    `Тип проекта: ${typeNames[getSelectedType()]}`,
    ...(pageCount>1?[`Доп. страниц: ${pageCount-1}`]:[]),
    `Дополнительные функции: ${
      extras.length ? extras.join(", ") : "Не выбраны"
    }`,
    `Предварительная стоимость: от ${price.toLocaleString("ru-RU")} ₽`
  ].join("\n");

  window.ym?.(116006901,'reachGoal','estimate_open');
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
    ...briefAnswers(),
    ...briefQuote(),
    `Описание: ${details || "Пока нет подробностей."}`
  ].join("\n");

  if (formMessage) {
    formMessage.textContent =
      "Открываем Telegram с подготовленной заявкой...";
  }

  window.ym?.(116006901,'reachGoal','brief_open');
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
  "Вы рассказываете о своей идее, а мы уточняем цели и задачи проекта.",
  "Обсуждаем стиль, структуру, необходимые функции и согласуем основные детали.",
  "Разрабатываем визуальную концепцию и продумываем удобство взаимодействия.",
  "Настраиваем функции и проверяем, как всё работает на разных устройствах.",
  "Проверяем результат, исправляем недочёты и передаём готовый проект."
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
      "Гость выбирает напиток в меню, добавляет его в демо-корзину и смотрит, как добраться до кофейни.",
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
 $('#caseVisit').href=new URL(c.url,"https://bloozy9.github.io/form-studio-final/").href;
 let discuss=$('#caseDiscuss');
 if(!discuss){
  discuss=document.createElement('a');
  discuss.id='caseDiscuss';
  discuss.className='button outline';
  discuss.style.margin='10px 0 0 6px';
  discuss.target='_blank';
  discuss.rel='noopener';
  discuss.textContent='Обсудить в Telegram';
  $('#caseVisit').after(discuss);
 }
 discuss.href='https://t.me/bloozy9?text='+encodeURIComponent('Здравствуйте! Мне понравился проект '+c.title+'. Хочу обсудить похожую задачу.');
 $('#caseDetails').replaceChildren(...c.details.map(([k,v])=>{
 const row=document.createElement('p'); row.textContent=k+' — '+v;return row
 }));
 modal.showModal();
});
if(modal) $('.close').onclick=()=>modal.close();
if(modal) modal.onclick=e=>{const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()};
const filters=[...document.querySelectorAll('[data-filter]')];
if(filters.length){
 function applyFilter(){
  const selected=filters.find(b=>b.dataset.filter===location.hash.slice(1))||filters[0];
  filters.forEach(btn=>{
   btn.setAttribute('aria-pressed',String(btn===selected));
   btn.classList.toggle('active',btn===selected);
  });
  document.querySelectorAll('.grid article').forEach(card=>{
   card.hidden=selected.dataset.filter!=='all'&&card.dataset.category!==selected.dataset.filter;
  });
 }
 filters.forEach(btn=>btn.onclick=()=>{
  const hash=btn.dataset.filter==='all'?'':'#'+btn.dataset.filter;
  if(location.hash!==hash)history.pushState(null,'',location.pathname+location.search+hash);
  applyFilter();
 });
 window.addEventListener('popstate',applyFilter);
 window.addEventListener('hashchange',applyFilter);
 applyFilter();
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
if(!motion.matches&&'IntersectionObserver' in window){
 const io=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.add('in');io.unobserve(target)}
 }));
 document.querySelectorAll('h2,.cover,details,.calculator-layout,.demo').forEach(x=>io.observe(x));
}
const canvas=$('canvas');
if(canvas){

 canvas.style.animation='none';
 try{sculpture(canvas)}catch(error){
  console.warn('Static sculpture',error);
  const still=new Image();
  still.src='loop.webp';
  still.alt='';
  still.style.width='100%';
  canvas.replaceWith(still);
 }
}

function sculpture(el){
 const gl=el.getContext('webgl',{alpha:true,antialias:true});
 if(!gl)throw Error('WebGL unavailable');
 const ext=gl.getExtension('WEBGL_debug_renderer_info');
 const software=ext&&/SwiftShader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
 if(software)throw Error('Static preview on software rendering');
 const program=gl.createProgram();
 function shader(type,source){
  const s=gl.createShader(type);
  gl.shaderSource(s,source);
  gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 vertex,axis;
 attribute float occlusion;
 uniform vec3 angles;
 varying vec3 normal,position;
 varying float shade;
 mat2 rot(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
 vec3 orient(vec3 p){
  p.xy=rot(angles.z)*p.xy;
  p.yz=rot(angles.x)*p.yz;
  p.xz=rot(angles.y)*p.xz;
  return p;
 }
 void main(){
  normal=orient(axis);
  position=orient(vertex);
  shade=occlusion;
  float w=1.-position.z*.045;
  gl_Position=vec4(position.xy/4.06,-position.z*.18,w);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec3 normal,position;
 varying float shade;
 float stripe(float d,float w){return exp(-d*d/(w*w));}
 void main(){
  vec3 n=normalize(normal);
  vec3 eye=normalize(vec3(0.,0.,22.)-position);
  vec3 r=reflect(-eye,n);
  float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
  float light=dot(n,normalize(vec3(-.6,.9,.45)));
  float band=r.y+.32*r.x+.12*r.z;
  vec3 c=vec3(.008,.015,.07)+vec3(.035,.12,.76)*smoothstep(-.4,.95,light);
  c+=vec3(.16,.33,1.)*stripe(band-.62,.32);
  c+=vec3(.67,.8,1.)*stripe(band-.72,.082)*(.68+.32*r.z);
  c+=vec3(.29,.48,.9)*stripe(band-.39,.022);
  c+=vec3(.11,.2,.86)*stripe(r.x+.3*r.y-.85,.17);
  c+=vec3(.9,.95,1.)*stripe(r.x+.3*r.y-.91,.038)*smoothstep(-.55,.5,r.z);
  c+=vec3(.08,.2,.93)*stripe(band+.82,.18);
  c+=vec3(.38,.72,1.)*stripe(band+.91,.026);
  c+=rim*vec3(.42,.69,1.);
  c*=clamp(shade,.17,1.)*(.83+.14*position.z);
  gl_FragColor=vec4(c,1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 // Precompute the tube and ambient occlusion once. Only orientation and light change per frame.
 const rows=224,cols=56,vertices=[],indices=[];
 const {sin,cos,hypot,PI}=Math;
 const path=u=>[sin(u)+2*sin(2*u),cos(u)-2*cos(2*u),-1.10*sin(3*u)];
 const samples=Array.from({length:16},(_,i)=>path(PI*i/8));
 for(let i=0;i<=rows;i++){
  const u=i*2*PI/rows,[cx,cy,cz]=path(u);
  const dx=cos(u)+4*cos(2*u),dy=-sin(u)+4*sin(2*u),dz=-3.3*cos(3*u);
  const length=hypot(dx,dy,dz),ax=dy/hypot(dx,dy),ay=-dx/hypot(dx,dy);
  const bx=-dz*ay/length,by=dz*ax/length,bz=(dx*ay-dy*ax)/length;
  const c=cos(1.5*u+.6),s=sin(1.5*u+.6);
  for(let j=0;j<=cols;j++){
   const v=j*2*PI/cols,a=.78*cos(v),b=.66*sin(v);
   const h=c*a-s*b,k=s*a+c*b;
   const x=cx+h*ax+k*bx,y=cy+h*ay+k*by,z=cz+k*bz;
   vertices.push(x,y,z,0,0,0,1);
   if(i<rows&&j<cols){
    const l=i*(cols+1)+j,r=l+cols+1;
    indices.push(l,r,l+1,r,r+1,l+1);
   }
  }
 }
 const index=(i,j)=>((i<0?rows-1:i>rows?1:i)*(cols+1)+(j+cols)%cols)*7;
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  const o=(i*(cols+1)+j)*7,l=index(i-1,i===0?j+cols/2:j),r=index(i+1,i===rows?j+cols/2:j),d=index(i,j-1),u=index(i,j+1);
  const v=vertices;
  const ax=v[r]-v[l],ay=v[r+1]-v[l+1],az=v[r+2]-v[l+2];
  const bx=v[u]-v[d],by=v[u+1]-v[d+1],bz=v[u+2]-v[d+2];
  let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
  const [cx,cy,cz]=path(i*2*PI/rows);
  const len=hypot(x,y,z)*Math.sign(x*(v[o]-cx)+y*(v[o+1]-cy)+z*(v[o+2]-cz));
  v[o+3]=x/=len;v[o+4]=y/=len;v[o+5]=z/=len;
  for(const sample of samples){
   const a=sample[0]-v[o],b=sample[1]-v[o+1],c=sample[2]-v[o+2],dist=a*a+b*b+c*c;
   v[o+6]-=.46*Math.max(a*x+b*y+c*z,0)/(Math.sqrt(dist)*(.25+dist));
  }
 }
 function buffer(target,data){
  gl.bindBuffer(target,gl.createBuffer());
  gl.bufferData(target,data,gl.STATIC_DRAW);
 }
 buffer(gl.ARRAY_BUFFER,new Float32Array(vertices));
 buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
 const angles=gl.getUniformLocation(program,'angles');
 for(const [name,count,offset] of [['vertex',3,0],['axis',3,12],['occlusion',1,24]]){
  const attr=gl.getAttribLocation(program,name);
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr,count,gl.FLOAT,false,28,offset);
 }
 gl.enable(gl.DEPTH_TEST);
 let x=0,y=0,tx=0,ty=0,t=0,last=0,frame=0,visible=true;
 function render(now){
  frame=0;
  if(!visible||document.hidden)return;
  if(!motion.matches&&last&&now-last<32){frame=requestAnimationFrame(render);return}
  t+=Math.min(.05,(now-last)/1000);last=now;
  x+=(tx-x)*.095;y+=(ty-y)*.095;
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(motion.matches)gl.uniform3f(angles,.27,-.28,.34);
  else gl.uniform3f(angles,.27+.44*Math.sin(.46*t)+y,-.28+.5*Math.sin(.33*t)+x,.34+.12*t);
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  if(!motion.matches)frame=requestAnimationFrame(render);
 }
 function resume(){if(!frame)frame=requestAnimationFrame(render)}
 const home=$('#home');
 home.onpointermove=e=>{
  if(e.pointerType==='mouse'){tx=(.5-e.clientX/innerWidth)*1.3;ty=(e.clientY/innerHeight-.5)*1.2}
 };
 home.onpointerleave=()=>{tx=ty=0};
 new ResizeObserver(()=>{
  const size=Math.min(1080,Math.round(el.clientWidth*Math.min(devicePixelRatio*1.3,2)));
  if(size&&el.width!==size){el.width=el.height=size;gl.viewport(0,0,size,size);resume()}
 }).observe(el);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(el);
 motion.addEventListener('change',resume);
 document.addEventListener('visibilitychange',resume);
 el.addEventListener('webglcontextlost',e=>{e.preventDefault();visible=false});
 el.addEventListener('webglcontextrestored',()=>{el.style.visibility='hidden';el.parentNode.style.background='url(loop.webp) center/contain no-repeat'},{once:true});
 resume();
}


// One live preview at a time. The cover remains a direct project link.
let preview=null;
function stopPreview(){
 if(!preview)return;
 const {frame,button,timer}=preview;
 clearTimeout(timer);
 frame?.remove();
 button.textContent='▷ Превью';
 button.setAttribute('aria-pressed','false');
 preview=null;
}
const previewWatch=new IntersectionObserver(items=>{
 for(const item of items)if(!item.isIntersecting&&preview?.cover===item.target)stopPreview();
});
document.querySelectorAll('article .cover').forEach(cover=>{
 const button=document.createElement('button');
 button.className='preview';
 button.textContent='▷ Превью';
 button.setAttribute('aria-pressed','false');
 button.setAttribute('aria-label','Превью '+cover.closest('article').querySelector('h3').textContent);
 cover.after(button);
 previewWatch.observe(cover);
 function start(manual){
  stopPreview();
  const state=preview={cover,button,manual};
  state.timer=setTimeout(()=>{
   const frame=state.frame=document.createElement('iframe');
   frame.title=button.getAttribute('aria-label');
   frame.tabIndex=-1;
   frame.inert=true;
   frame.setAttribute('sandbox','allow-scripts allow-same-origin');
   frame.src=cover.href;
   button.textContent='Загрузка…';
   button.setAttribute('aria-pressed','true');
   frame.onload=()=>{
    if(preview!==state||!frame.isConnected)return;
    const win=frame.contentWindow;
    button.textContent='× Закрыть';
    frame.classList.add('live');
    if(motion.matches||new URL(cover.href).origin!==location.origin)return;
    const begin=performance.now()+3600;
    function scroll(now){
     if(preview!==state||!frame.isConnected)return;
     const t=Math.max(0,Math.min(1,(now-begin)/17000));
     win.scrollTo({top:(win.document.documentElement.scrollHeight-win.innerHeight)*(.5-.5*Math.cos(t*Math.PI)),behavior:'instant'});
     if(t<1)requestAnimationFrame(scroll);
    }
    requestAnimationFrame(scroll);
   };
   cover.append(frame);
  },manual?0:450);
 }
 button.onclick=()=>preview?.cover===cover?stopPreview():start(true);

 cover.parentElement.onpointerleave=()=>{if(preview?.cover===cover&&!preview.manual)stopPreview()};
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')stopPreview()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview()});
document.addEventListener('click',e=>{if(!e.target.closest('.preview,.cover'))stopPreview()});
if(priceElement&&!motion.matches)new MutationObserver(()=>{
 priceElement.getAnimations().forEach(a=>a.cancel());
 priceElement.animate([{transform:'translateY(7px)',color:'#89afff'},{transform:'none',color:'#fff'}],{duration:380});
}).observe(priceElement,{childList:true});

// A short, editable brief. Only the final action opens Telegram.
function briefAnswers(){
 return [...requestForm.querySelectorAll('fieldset')].map(group=>{
  const selected=[...group.querySelectorAll(':checked')].map(input=>input.value);
  return selected.length?group.querySelector('legend').textContent+' — '+selected.join(', '):'';
 }).filter(Boolean);
}
if(requestForm){
 const f=requestForm, [nameField,typeField,detailsField]=f.querySelectorAll('label');
 const submit=f.querySelector('button'), type=f.querySelector('select');
 type.add(new Option('Нужна консультация'));
 const questions=[
  ['Цель','Автоматизировать задачи','Улучшить сайт','Привлекать заявки','Продавать товары','Принимать записи','Показать работы'],
  ['Бюджет','До 10 000 ₽','10–20 тыс. ₽','Больше 20 тыс. ₽','Нужен расчёт'],
  ['Срок','В течение месяца','Через 1–2 месяца','Без точной даты']
 ];
 const groups=questions.map(([label,...options],i)=>{
  const el=document.createElement('fieldset');
  el.innerHTML='<legend>'+label+'</legend>'+options.map(v=>'<label><input type="'+(i?'radio':'checkbox')+'" name="q'+i+'" value="'+v+'"><span>'+v+'</span></label>').join('');
  return el;
 });
 const stages=[[typeField,groups[0]],[groups[1],groups[2]],[nameField,detailsField]];
 f.classList.add('brief');
 const status=document.createElement('div'),back=document.createElement('button'),next=document.createElement('button');
 status.setAttribute('role','status');status.className='briefStatus';
 back.type=next.type='button';back.textContent='← Назад';next.textContent='Далее →';next.className='button';
 const summary=document.createElement('p');
 summary.className='summary';
 submit.firstChild.textContent='Продолжить в Telegram ';
 f.replaceChildren(status,...stages.flat(),summary,back,next,submit,formMessage);
 let page=0;
 function step(n){
  page=n;
  stages.forEach((stage,i)=>stage.forEach(el=>el.hidden=i!==n));
  status.textContent=['01 / Задача','02 / Бюджет и сроки','03 / Проверьте бриф'][n];
  summary.textContent=[type.value,...briefAnswers(),...briefQuote()].join(' · ');
  back.hidden=n===0;next.hidden=n===2;
  submit.hidden=formMessage.hidden=summary.hidden=n!==2;
  nameField.querySelector('input').disabled=n!==2;
  if(f.getBoundingClientRect().top<70&&n!==0)f.scrollIntoView({block:'start'});
 }
 f.addEventListener('change',()=>{if(page===2)summary.textContent=[type.value,...briefAnswers(),...briefQuote()].join(' · ')});
 type.addEventListener('change',e=>{if(e.isTrusted)attachQuote=false;if(page!==0)step(0)});
 next.onclick=()=>{if(type.reportValidity())step(page+1)};
 back.onclick=()=>step(page-1);
 f.addEventListener('submit',e=>{if(page!==2){e.preventDefault();e.stopImmediatePropagation();next.click()}},true);
 step(0);
}
