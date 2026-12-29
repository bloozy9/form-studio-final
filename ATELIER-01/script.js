'use strict';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const engine = window.gsap && window.ScrollTrigger;
if (engine) gsap.registerPlugin(ScrollTrigger);
const animate = () => Boolean(engine && !reduce.matches);
const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const asset = name => 'assets/' + name + '.webp';

const projects = [
  {
    title: ['Дом', 'в соснах'], place: 'Репино', year: 2025, area: 386, type: 'Частная резиденция',
    main: 'hero', second: 'pine-in',
    lead: 'Два горизонтальных объёма между стволами старых сосен. Верхний этаж выступает вперёд и укрывает террасу от дождя.',
    description: 'Вход со стороны улицы почти не виден за стеной из бетона. За поворотом открывается гостиная во всю ширину сада. Уровень каменного пола совпадает с настилом у воды, поэтому летом комната продолжается за пределами стеклянного фасада. Деревянные ламели на втором этаже закрывают спальни от низкого вечернего солнца.',
    caption: 'Гостиная. Тонкие стойки остекления совпадают с ритмом стволов за окном.'
  },
  {
    title: ['Тихий', 'этаж'], place: 'Москва', year: 2024, area: 142, type: 'Интерьер квартиры',
    main: 'flat', second: 'interior-in',
    lead: 'Свет проходит через всю квартиру. Высокие проёмы соединяют гостиную, столовую и кабинет в одну анфиладу.',
    description: 'В центре плана мы сохранили несущую стену и подчеркнули глубину проёма плавным сводом. Кухня и шкафы убраны в объём из ореха. Высокие окна оставили открытыми, а в зоне отдыха выбрали низкую мебель. На стенах — известковая штукатурка, её оттенок меняется от холодного утром до медового к вечеру.',
    caption: 'Столовая. Округлый край стола повторяет линию проёма.'
  },
  {
    title: ['Берег', 'Ладоги'], place: 'Карелия', year: 2025, area: 118, type: 'Загородный дом',
    main: 'shore', second: 'lake-in',
    lead: 'Узкий дом стоит вдоль гранитной гряды. В торце под двускатной крышей — одно большое окно на Ладогу.',
    description: 'Пятно застройки определили по естественным уступам скалы. За тёмной деревянной обшивкой последовательно расположены прихожая, две небольшие спальни и общая комната с камином. Переход от невысокого коридора к открытому коньку крыши усиливает ощущение простора у воды.',
    caption: 'У окна проходит длинная скамья. С неё видны только сосны и линия горизонта.'
  },
  {
    title: ['Галерея', '«Проём»'], place: 'Санкт-Петербург', year: 2026, area: 640, type: 'Галерея скульптуры',
    main: 'art', second: 'gallery-out',
    lead: 'Маршрут начинается с глубокой арки. Её пропорции повторяются в залах разной высоты, задавая шаг всей экспозиции.',
    description: 'Стены из светлого травертина поворачивают посетителя от оживлённой улицы к тихому внутреннему двору. В центральном зале свет падает через проём в кровле. В течение дня граница тени медленно проходит по бронзовой скульптуре. Небольшие боковые залы можно объединять для временных выставок.',
    caption: 'Фасад галереи. Бронзовая дверь утоплена в толщу каменной стены.'
  }
].map(p => ({...p, name: p.title.join(' ')}));

const header = $('#header');
const updateHeader = () => header.classList.toggle('compact', scrollY > 50);
addEventListener('scroll', updateHeader, { passive:true });
updateHeader();

function goTo(hash) {
  const section = document.getElementById(hash.slice(1));
  if (!section) return;
  if (location.hash !== hash) history.pushState(null, '', hash);
  section.tabIndex = -1;
  section.focus({preventScroll:true});
  section.scrollIntoView({behavior:reduce.matches ? 'instant' : 'smooth'});
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const hash = link.getAttribute('href');
  const dialog = link.closest('dialog');
  if (dialog) hideDialog(dialog, () => goTo(hash));
  else goTo(hash);
});

// Native dialogs keep focus within an open menu or project.
const menu = $('#menu');
const viewer = $('#case');
const album = $('#album');
const burger = $('.burger');
let viewed = 0;

function showDialog(dialog) {
  dialog.showModal();
  dialog.scrollTop = 0;
  if (animate()) {
    gsap.fromTo(dialog, {clipPath:'inset(100% 0 0)'}, {clipPath:'inset(0% 0 0)', duration:.48, ease:'power3.inOut', clearProps:'clipPath'});
    if (dialog === menu) gsap.fromTo($$('nav a',menu), {y:36,opacity:0}, {y:0, opacity:1, duration:.6, ease:'power3.out', stagger:.045, delay:.24, clearProps:'transform,opacity'});
  }
}

function hideDialog(dialog, after) {
  if (!dialog.open) return;
  if (engine) {
    gsap.killTweensOf(dialog);
    dialog.style.removeProperty('clip-path');
  }
  dialog.close();
  if (dialog === menu) burger.setAttribute('aria-expanded','false');
  after?.();
}
for (const d of [menu, viewer, album]) {
  $('.close',d).addEventListener('click', () => hideDialog(d));
  d.addEventListener('cancel',e => { e.preventDefault(); hideDialog(d); });
}
burger.addEventListener('click',() => {
  burger.setAttribute('aria-expanded','true');
  showDialog(menu);
});

function openProject(id) {
  viewed = id;
  const p = projects[id];
  const next = projects[(id+1) % projects.length];
  $('.next-case img').src = asset(next.main);
  const cover = $('.case-main');
  cover.src = asset(p.main);
  cover.alt = p.name + ', ' + p.place;
  $('.case-second').src = asset(p.second);
  $('.case-second').alt = p.caption;
  $('.case-label p').textContent = p.place + '  /  ' + p.year;
  $('#caseTitle').textContent = p.name;
  $('.case-copy .lead').textContent = p.lead;
  $('.description').textContent = p.description;
  $('figcaption',viewer).textContent = p.caption;
  $('.next-case em').textContent = next.name;
  const entries = [['Проект',p.type],['Место',p.place],['Площадь',p.area+' м²'],['Год',p.year],['Статус','Концепция']];
  $('dl',viewer).replaceChildren(...entries.flatMap(pair => pair.map((value,i) => {
    const node = document.createElement(i ? 'dd' : 'dt');
    node.textContent = value;
    return node;
  })));
  if (!viewer.open) showDialog(viewer);
  else {
    viewer.scrollTop = 0;
    $('.close',viewer).focus({preventScroll:true});
  }
  if (animate()) {
    gsap.fromTo(cover,{scale:1.13,opacity:.3},{scale:1,opacity:1,duration:1.35,ease:'power3.out',overwrite:true});
    gsap.fromTo('#caseTitle',{y:45,opacity:0},{y:0,opacity:1,duration:.85,delay:.25,ease:'power3.out',overwrite:true});
  }
}
$('.next-case').onclick = () => openProject((viewed+1)%projects.length);
$$('.project').forEach(button => {
  button.onclick = () => openProject(Number(button.dataset.project));
  const frame = $('.frame',button);
  const detail = new Image();
  detail.alt='';
  detail.loading='lazy';
  detail.className='alternate';
  detail.src=asset(projects[Number(button.dataset.project)].second);
  frame.insertBefore(detail,$('.view',frame));
  frame.addEventListener('pointermove',ev => {
    if (reduce.matches || ev.pointerType !== 'mouse') return;
    const r = frame.getBoundingClientRect();
    frame.style.setProperty('--mx',clamp(ev.clientX-r.left,59,r.width-59)+'px');
    frame.style.setProperty('--my',clamp(ev.clientY-r.top,59,r.height-59)+'px');
  });
});

// The cover does not auto-advance. The photograph, counter and project link stay in sync.
const hero = $('.hero');
const slides = $$('.slide');
let current = 0;
const previews=slides.map((slide,i)=>{
 const b=document.createElement('button');
 b.setAttribute('aria-label','Показать проект «'+projects[i].name+'»');
 b.setAttribute('aria-pressed',String(i===0));
 const img=new Image();
 img.alt='';img.src=$('img',slide).src;
 b.append(img);
 b.onclick=()=>{if(i!==current)changeSlide(i-current)};
 $('.previews').append(b);
 return b;
});
function changeSlide(dir) {
  const previous = current;
  current = (previous+dir+slides.length)%slides.length;
  previews.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
  const slide = slides[current];
  const p = projects[current];
  slides.forEach((s,i) => {
    s.classList.toggle('active',i === current);
    s.setAttribute('aria-hidden',String(i!==current));
    s.style.zIndex = i === current ? 2 : 1;
    if (engine) {
      gsap.killTweensOf([s,$('img',s)]);
      gsap.set(s,{clearProps:'visibility,clipPath'});
      gsap.set($('img',s),{clearProps:'transform'});
    }
  });
  $('.edition .eyebrow').textContent = p.type;
  $('h1 b').textContent = p.title[0];
  $('h1 em').textContent = p.title[1];
  const specs = [p.place,p.area+' м²',p.year];
  $$('.spec span').forEach((el,i) => el.textContent = specs[i]);
  $('#index').textContent = String(current+1).padStart(2,'0');
  $('.sequence').style.setProperty('--offset',current*100+'%');
  if (!animate()) return;
  const last = slides[previous];
  last.style.visibility = 'visible';
  gsap.fromTo(slide,{clipPath:dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{
    duration:.95,clipPath:'inset(0 0 0 0)',ease:'power4.inOut',
    onComplete:() => { last.style.removeProperty('visibility'); }
  });
  gsap.fromTo($('img',slide),{scale:1.13},{scale:1,duration:1.62,ease:'power3.out'});
  gsap.fromTo('h1 b',{yPercent:103},{yPercent:0,duration:.82,stagger:.07,ease:'power4.out',overwrite:true});
  gsap.fromTo('.edition p',{opacity:0,y:8},{opacity:1,y:0,duration:.65,ease:'power2.out',overwrite:true});
}
$$('[data-dir]').forEach(btn => btn.onclick = () => changeSlide(Number(btn.dataset.dir)));
$('#heroProject').onclick = () => openProject(current);
hero.addEventListener('keydown', ev => {
  if (ev.key==='ArrowRight' || ev.key==='ArrowLeft') {
    ev.preventDefault();
    changeSlide(ev.key==='ArrowRight'?1:-1);
  }
});
function enableSwipe(target,step) {
  let start;
  target.addEventListener('touchstart', e => {
    start = e.touches.length===1 ? e.touches[0] : null;
  },{passive:true});
  target.addEventListener('touchcancel', () => {start=null;});
  target.addEventListener('touchend', e => {
    if (!start) return;
    const dx=start.clientX-e.changedTouches[0].clientX;
    const dy=start.clientY-e.changedTouches[0].clientY;
    if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5) step(dx>0?1:-1);
    start=null;
  },{passive:true});
}
enableSwipe(hero,changeSlide);

// Each project uses its cover, the alternate portfolio view and the detail.
let pictures=[], photoIndex=0;
function selectPhoto(index) {
  photoIndex=(index+pictures.length)%pictures.length;
  const image=$('.album-stage img');
  const photo=pictures[photoIndex];
  image.src=photo.src;
  image.alt=photo.alt;
  $$('.album-strip button').forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(i===photoIndex));
  });
  $('.album-bar p').textContent='0'+(photoIndex+1)+' / 0'+pictures.length;
  if (animate()) gsap.fromTo(image,{scale:1.04,opacity:.35},{scale:1,opacity:1,duration:.6,ease:'power3.out',overwrite:true});
}
function openAlbum(index) {
  const p=projects[viewed];
  pictures=[$('img',slides[viewed]),$$('.project img:first-child')[viewed],$('.case-second')];
  $('#albumTitle').textContent=p.name;
  $('.album-strip').replaceChildren(...pictures.map((photo,i)=>{
    const choice=document.createElement('button');
    choice.setAttribute('aria-label','Фото '+(i+1)+'. '+photo.alt);
    const img=new Image();
    img.src=photo.src;
    img.alt='';
    choice.append(img);
    choice.onclick=()=>selectPhoto(i);
    return choice;
  }));
  showDialog(album);
  selectPhoto(index);
}
$('.open-photos').onclick=()=>openAlbum(0);
$('.detail-photo').onclick=()=>openAlbum(2);
const stepPhoto=dir=>selectPhoto(photoIndex+dir);
$('.album-steps .prev').onclick=()=>stepPhoto(-1);
$('.album-steps .next').onclick=()=>stepPhoto(1);
album.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    stepPhoto(e.key==='ArrowRight'?1:-1);
  }
});
enableSwipe($('.album-stage'),stepPhoto);

// Keep exactly one topic visible, also in browsers without details[name].
const topics = $$('.expert-list details');
const topicsPhoto = $('.expert-photo img');
const topicsImages = ['gallery-out','interior-in','pine-in','art','atelier'];
topics.forEach((topic,i) => {
  $('summary',topic).addEventListener('click',ev=>{
    ev.preventDefault();
    if (topic.open) return;
    topics.forEach(other=>{other.open = other===topic;});
    topicsPhoto.src = asset(topicsImages[i]);
    if (animate()) {
      gsap.fromTo(topicsPhoto,{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)',duration:.68,ease:'power3.inOut',overwrite:'auto'});
      gsap.fromTo($('p',topic),{opacity:0,y:12},{opacity:1,y:0,duration:.55,overwrite:true});
      ScrollTrigger.refresh();
    }
  });
});

const form = $('#brief');
const fields = [form.elements.name,form.elements.email,form.elements.message];
const result = $('.result');
const draft = $('.draft');
form.noValidate = true;
function validate(input) {
  const val = input.value.trim();
  let error = '';
  if (input.name==='name' && ((val.match(/\p{L}/gu)||[]).length<2)) error='Введите имя, минимум две буквы.';
  if (input.name==='email' && (!input.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(val))) error='Проверьте адрес электронной почты.';
  if (input.name==='message' && val.length<10) error='Опишите задачу хотя бы в 10 символах.';
  input.setAttribute('aria-invalid',String(!!error));
  $('#'+input.name+'-error').textContent = error;
  return !error;
}
fields.forEach(field=>field.addEventListener('input',()=>{
  if (field.getAttribute('aria-invalid')==='true') validate(field);
  result.hidden = true;
  $('.prepare').hidden = false;
}));
form.addEventListener('submit',e=>{
  e.preventDefault();
  const errors = fields.filter(f=>!validate(f));
  if (errors.length) return errors[0].focus();
  draft.value = ['Имя: ','Почта: ','Задача: '].map((s,i)=>s+fields[i].value.trim()).join('\n');
  result.hidden = false;
  $('.prepare').hidden = true;
  $('#feedback').textContent='Заявка подготовлена. Текст остался на вашем устройстве.';
  $('#copy').focus({preventScroll:true});
  result.scrollIntoView({behavior:reduce.matches?'instant':'smooth', block:'nearest'});
  if (animate()) gsap.fromTo(result,{opacity:0,y:14},{opacity:1,y:0,duration:.52});
});
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    $('#feedback').textContent='Текст заявки скопирован.';
  } catch {
    draft.focus();
    draft.select();
    $('#feedback').textContent='Текст выделен. Выберите «Копировать» на устройстве.';
  }
};

// Line and word masks preserve real text, emphasis and reading order.
function splitHeadings() {
  $$('[data-split]').forEach(h=>{
    const walker=document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    const nodes=[];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node=>{
      node.replaceWith(...node.textContent.split(/(\s+)/).map(token=>{
        if (!token.trim()) return token;
        const mask=document.createElement('span');
        mask.className='word-mask';
        const word=document.createElement('span');
        word.className='word';
        word.textContent=token;
        mask.append(word);
        return mask;
      }));
    });
  });
}
function setupMotion() {
  if (!engine) return;
  let split=false;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
    if (!split) { splitHeadings(); split=true; }
    gsap.to('.hero-scene',{yPercent:16,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:.6}});
    $$('[data-split]').forEach(h=>{
      gsap.from($$('.word',h),{yPercent:125,rotate:3,duration:1.04,stagger:.07,ease:'power4.out',
        scrollTrigger:{trigger:h,start:'top 94%',once:true}});
    });
    $$('[data-rise],.tag,.caption,.expert-list details').forEach(el=>{
      gsap.from(el,{opacity:0,y:25,duration:.85,ease:'power3.out',clearProps:'opacity,transform',
        scrollTrigger:{trigger:el,start:'top 95%',once:true}});
    });
    $$('.frame').forEach((frame,i)=>{
      const images=$$('img',frame);
      gsap.fromTo(images,{yPercent:-5.5},{yPercent:5.5,ease:'none',scrollTrigger:{trigger:frame,start:'top bottom',end:'bottom top',scrub:.55}});
      gsap.fromTo(frame,{clipPath:i%2?'inset(0 100% 0 0)':'inset(0 0 100% 0)'},{
        clipPath:'inset(0 0% 0% 0)',duration:1.12,ease:'power3.inOut',clearProps:'clipPath',
        scrollTrigger:{trigger:frame,start:'top 97%',once:true}});
    });
  });
  document.fonts.ready.then(()=>ScrollTrigger.refresh());
}
function startCover() {
  document.documentElement.classList.remove("booting");
  if (!animate() || location.hash || scrollY>0) return;
  const loader=$('.loader');
  const end=()=>{
    document.body.classList.remove('is-loading');
    loader.hidden=true;
  };
  document.body.classList.add('is-loading');
  let intro;
  const timeout=setTimeout(()=>{intro?.progress(1);end();},2600);
  const titleLines=$$('h1 b');
  gsap.from('.load-word span',{yPercent:100,stagger:.09,duration:.6,ease:'power4.out'});
  gsap.from('.load-mark',{clipPath:'inset(100% 0 0)',duration:.7,ease:'power3.inOut'});
  let progress=0;
  const meter={value:0};
  const paint=()=>{
    $('#percent').textContent=String(Math.round(meter.value)).padStart(2,'0')+'%';
    $('.load-scale i').style.transform='scaleX('+meter.value/100+')';
  };
  const jobs=[$('.slide img').decode(),document.fonts.ready];
  const pending=jobs.map(task=>Promise.resolve(task).catch(()=>{}).then(()=>{
    progress+=45;
    gsap.to(meter,{value:progress,duration:.48,onUpdate:paint,overwrite:true});
  }));
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  Promise.race([Promise.all([...pending,delay(340)]),delay(950)]).then(()=>{
    gsap.killTweensOf(meter);
    if (!animate() || loader.hidden) return end();
    intro=gsap.timeline({defaults:{ease:'power3.out'}})
      .to(meter,{value:100,duration:.19,onUpdate:paint})
      .to('.load-inner',{y:-24,opacity:0,duration:.36})
      .to(loader,{clipPath:'inset(0 0 100% 0)',duration:.68,ease:'power4.inOut',onComplete:end},.24)
      .from('.slide.active img',{scale:1.09,duration:1.55},.24)
      .from(titleLines,{yPercent:123,rotate:2,stagger:.075,duration:.87,ease:'power4.out'},.36)
      .from(['#header','.hero-text p','#heroProject','.hero-tools'],{opacity:0,y:12,duration:.6,stagger:.06,clearProps:'transform,opacity'},.31)
      .eventCallback('onComplete',()=>clearTimeout(timeout));
  });
}
startCover();
if(engine) $('#model').classList.add('scroll-story');
setupMotion();


// A scale model built in local coordinates. Each group has its own floor datum.
// The same geometry drives the WebGL scene and the projected canvas fallback.
function buildResidence(T, scene) {
  const boxGeo = new T.BoxGeometry(1,1,1);
  const materials = new Map();
  const base = new T.Group(), first = new T.Group(), second = new T.Group(), roof = new T.Group();
  scene.add(base,first,second,roof);
  const palette = {
    stone:0xd9cbb5, concrete:0xe9dfce, oak:0xae8055, wood:0x684b3a,
    window:0x43504f, water:0x728f90, metal:0x383934, plaster:0xf9eedb,
    plinth:0x958876, moss:0x87836c, linen:0xeee4d3, brass:0xbc9563
  };
  function add(group, kind, size, pos, geometry=boxGeo) {
    if (!materials.has(kind)) {
      const mat = new T.MeshStandardMaterial({
        color:palette[kind], roughness:kind==='water'?.18:.76, metalness:kind==='brass'?.35:0
      });
      if (kind==='window') { mat.transparent=true; mat.opacity=.48; mat.depthWrite=false; }
      materials.set(kind,mat);
    }
    const mesh = new T.Mesh(geometry,materials.get(kind));
    mesh.scale.set(...size);
    mesh.position.set(...pos);
    mesh.castShadow = kind!=='window';
    mesh.receiveShadow = true;
    mesh.userData.kind = kind;
    group.add(mesh);
    return mesh;
  }
  const b = (g,mat,w,h,d,x,y,z)=>add(g,mat,[w,h,d],[x,y,z]);
  const post = (g,x,y,z,h)=>b(g,'metal',.055,h,.055,x,y+h/2,z);

  // Base, inlaid pool, paths and three ranks of stone treads.
  b(base,'plinth',16,.42,10.6,0,-.26,0);
  b(base,'stone',16,.1,10.6,0,0,0);
  b(base,'moss',15.8,.025,10.4,0,.053,0);
  b(base,'concrete',12,.15,6.45,.2,.13,-1.23);
  b(base,'stone',10.7,.095,2.4,-.12,.112,3.18);
  b(base,'water',10.36,.055,2.07,-.12,.168,3.18);
  for(let i=0;i<4;i++) b(base,'concrete',1.45,.05,.54,5.94,.18-.028*i,2.27+i*.54);
  for(let i=0;i<6;i++) b(base,'stone',1.26,.05,.58,-6.61,.083,-3.3+i*.72);
  for(let i=0;i<7;i++) b(base,'plinth',.018,.012,.9,-4.5+i*1.52,.205,1.51);
  // Fine, layered radial profiles read as cut-paper pines.
  const pineShape = new T.ConeGeometry(.5,1,9);
  const trunk = new T.CylinderGeometry(.35,.5,1,7);
  [[-7,1.56,4.6],[-6.3,3.5,3],[-7.27,3,3.85],[7,-3.2,5.25],[6.68,-1.74,3.4],[-6.8,-4.47,4],[5.3,-4.65,3.68]].forEach(([x,z,h],i)=>{
    add(base,'wood',[.105,h*.72,.105],[x,h*.36,z],trunk);
    for(let j=0;j<5;j++) {
      const diameter=h*(.34-.044*j);
      const leaf=add(base,j%2?'plinth':'moss',[diameter,h*.32,diameter],[x,h*(.45+.096*j),z],pineShape);
      leaf.rotation.y=.5*i+.42*j;
    }
  });

  // Living room, service core, window grid and oak privacy screens.
  b(first,'stone',10.7,1.9,.18,0,.95,-3.67);
  b(first,'wood',1.78,1.82,.16,-2.36,.91,-3.83);
  b(first,'brass',.04,.63,.055,-1.7,.92,-3.935);
  for(let i=0;i<16;i++) b(first,'oak',.065,1.86,.13,-.95+i*.132,.93,-3.82);
  b(first,'metal',3.3,.74,.07,3.06,1.08,-3.79);
  b(first,'window',3.22,.665,.08,3.06,1.08,-3.8);
  b(first,'stone',3.48,.065,.24,3.06,.7,-3.85);
  b(first,'concrete',.22,1.9,4.46,-5.27,.95,-1.5);
  b(first,'oak',2,1.9,2.52,-2.36,.95,-2.36);
  b(first,'concrete',.18,1.9,3.6,.38,.95,-1.94);
  b(first,'wood',3.3,.52,.52,3,.26,-3.25);
  b(first,'window',10.42,1.87,.024,0,.95,.71);
  b(first,'window',.024,1.87,4.43,5.21,.95,-1.5);
  for(let i=0;i<=8;i++) post(first,-5.21+i*1.3025,0,.73,1.9);
  for(let i=0;i<=2;i++) post(first,5.21,0,-3.67+i*1.47,1.9);
  for(let i=0;i<14;i++) b(first,'oak',.062,1.9,.25,-1.1+.106*i,.95,.84);
  b(first,'linen',2.45,.33,.79,3,.225,-1.86);
  b(first,'linen',2.45,.47,.12,3,.43,-2.24);
  b(first,'oak',1.65,.18,.7,3,.21,-.74);
  b(first,'wood',1.65,.32,.82,-3.1,.36,-.46);
  for(let i=0;i<10;i++) b(first,'concrete',.85,.165,.22,-4.58,.1+i*.188,-1.17-i*.22);
  for(let i=0;i<2;i++){
    b(first,'wood',1.4,.09,.43,3.72,.14,1.18+i*.53);
    b(first,'linen',1.21,.065,.4,3.74,.22,1.18+i*.53);
  }

  // Upper slab projects past the columns. Cutouts, fins and rooms remain visible from above.
  b(second,'concrete',11.9,.32,5.45,.25,.16,-1.13);
  b(second,'stone',11.84,.045,5.38,.25,.337,-1.13);
  b(second,'concrete',11.9,1.68,.22,.25,1.16,-3.745);
  for(const x of [-3.65,-.43,2.52,4.46]) {
    b(second,'metal',1.31,1.27,.06,x,1.17,-3.88);
    b(second,'window',1.23,1.18,.042,x,1.17,-3.908);
    for(let i=0;i<5;i++) b(second,'oak',.045,1.27,.14,x-.56+i*.13,1.17,-3.96);
    b(second,'stone',1.45,.052,.23,x,.53,-3.945);
  }
  b(second,'concrete',.24,1.68,5.3,6.08,1.16,-1.1);
  b(second,'concrete',.24,1.68,5.3,-5.58,1.16,-1.1);
  b(second,'concrete',4.18,1.68,.24,-3.61,1.16,1.47);
  for(const x of [-1.6,1.42,3.78]) b(second,'plaster',.115,1.66,4.03,x,1.16,-1.66);
  for(const x of [-.04,2.62,4.89]) {
    b(second,'oak',1.54,.18,2.12,x,.47,-2.56);
    b(second,'linen',1.49,.18,2.04,x,.65,-2.52);
    b(second,'plaster',1.26,.09,.41,x,.78,-3.13);
  }
  b(second,'window',7.46,1.68,.03,2.2,1.16,.94);
  for(let i=0;i<=7;i++) post(second,-1.52+i*1.07,.32,.96,1.68);
  for(const x of [-1.43,1.13,5.24]) {
    for(let i=0;i<7;i++) b(second,'oak',.046,1.68,.23,x+i*.102,1.16,1.23);
  }
  b(roof,'concrete',11.9,.29,5.45,.25,.145,-1.13);
  b(roof,'stone',11.63,.02,5.17,.25,.297,-1.13);
  for(const z of [-3.815,1.55]) b(roof,'concrete',11.9,.09,.08,.25,.335,z);
  for(const x of [-5.66,6.16]) b(roof,'concrete',.08,.09,5.45,x,.335,-1.13);
  b(roof,'plinth',2.12,.048,.96,-2.8,.33,-2.1);
  b(roof,'window',1.98,.051,.83,-2.8,.364,-2.1);
  for(let i=0;i<5;i++) b(roof,'metal',.028,.04,.84,-3.76+i*.48,.402,-2.1);
  b(roof,'concrete',.68,.51,.55,1.15,.55,-2.68);
  return [base,first,second,roof];
}

// Orthographic software renderer for devices without WebGL. Scan-convert the
// triangles into depth buffers for the light and camera to preserve hidden edges.
function canvasRenderer(canvas, T, scene, camera) {
  const ctx=canvas.getContext('2d');
  const pv=new T.Matrix4(), matrix=new T.Matrix4();
  const light=new T.Vector3(-.6,.96,.53).normalize();
  const sun=new T.OrthographicCamera(-11,11,11,-11,.1,80);
  sun.position.copy(light).multiplyScalar(27);
  sun.lookAt(0,0,0);
  sun.updateMatrixWorld();
  const meshes=[];
  const side=768, shadows=new Float32Array(side*side);
  let frame, pixels, depths;
  scene.traverse(m=>{
    if(!m.isMesh) return;
    const geo=m.geometry, p=geo.attributes.position;
    const index=geo.index.array;
    const faces=[];
    const shade=(c,k)=>m.material.color.clone().multiplyScalar(c*k).getHex();
    for(let i=0;i<index.length;i+=3) {
      const n=new T.Vector3().fromBufferAttribute(geo.attributes.normal,index[i]);
      const br=.52+Math.max(0,n.dot(light))*.76;
      faces.push({i:index[i],j:index[i+1],k:index[i+2], lit:shade(br,1), dark:shade(br,.59)});
    }
    const vectors=()=>Array.from({length:p.count},()=>new T.Vector3());
    meshes.push({m,p,faces,vertices:vectors(),sunlight:vectors(),glass:m.material.transparent});
  });
  meshes.sort((a,b)=>Number(a.glass)-Number(b.glass));
  function raster(a,b,c,face,lightBuffer,glass,sa,sb,sc) {
    const w=lightBuffer?side:frame.width, h=lightBuffer?side:frame.height;
    const buffer=lightBuffer?shadows:depths;
    const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y;
    const det=bx*cy-cx*by;
    if(det>=-.00001) return;
    const x0=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),x1=Math.min(w,Math.ceil(Math.max(a.x,b.x,c.x)));
    const y0=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),y1=Math.min(h,Math.ceil(Math.max(a.y,b.y,c.y)));
    const du=cy/det,dv=-by/det,dzu=b.z-a.z,dzv=c.z-a.z;
    for(let y=y0;y<y1;y++) {
      let u=du*(x0+.5-a.x)-(y+.5-a.y)*cx/det;
      let v=dv*(x0+.5-a.x)+(y+.5-a.y)*bx/det;
      for(let x=x0,i=y*w+x0;x<x1;x++,i++,u+=du,v+=dv) {
        if(u<0 || v<0 || u+v>1) continue;
        const z=a.z+dzu*u+dzv*v;
        if(z>=buffer[i]) continue;
        buffer[i]=z;
        if(lightBuffer) continue;
        const t=1-u-v;
        const sx=(t*sa.x+u*sb.x+v*sc.x)|0,sy=(t*sa.y+u*sb.y+v*sc.y)|0;
        const sz=t*sa.z+u*sb.z+v*sc.z;
        const rgb=shadows[sy*side+sx]+.0009<sz?face.dark:face.lit;
        const r=rgb>>16,g=(rgb>>8)&255,bv=rgb&255,k=i*4;
        if(glass && pixels[k+3]) {
          pixels[k]=pixels[k]*.41+r*.59;
          pixels[k+1]=pixels[k+1]*.41+g*.59;
          pixels[k+2]=pixels[k+2]*.41+bv*.59;
        } else {
          pixels[k]=r; pixels[k+1]=g; pixels[k+2]=bv; pixels[k+3]=255;
        }
      }
    }
  }
  function pass(cam,lightBuffer) {
    pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    const w=(lightBuffer?side:frame.width)*.5,h=(lightBuffer?side:frame.height)*.5;
    for(const {m,p,faces,vertices,sunlight:s,glass} of meshes) {
      if(!m.parent.visible) continue;
      const v=lightBuffer?s:vertices;
      matrix.multiplyMatrices(pv,m.matrixWorld);
      v.forEach((point,i)=>{
        point.fromBufferAttribute(p,i).applyMatrix4(matrix);
        point.x=(point.x+1)*w;
        point.y=(1-point.y)*h;
      });
      if(lightBuffer && glass) continue;
      for(const f of faces) raster(v[f.i],v[f.j],v[f.k],f,lightBuffer,glass,s[f.i],s[f.j],s[f.k]);
    }
  }
  return {
    resize(w,h,dpr){
      const scale=Math.min(Math.max(1.25,dpr),Math.sqrt(1000000/(w*h)));
      canvas.width=Math.floor(w*scale);canvas.height=Math.floor(h*scale);
      frame=ctx.createImageData(canvas.width,canvas.height);
      pixels=frame.data;
      depths=new Float32Array(canvas.width*canvas.height);
    },
    draw(){
      if(!frame) return;
      camera.updateMatrixWorld();
      scene.updateMatrixWorld();
      pixels.fill(0);depths.fill(1);shadows.fill(1);
      pass(sun,true);
      pass(camera,false);
      ctx.putImageData(frame,0,0);
    }
  };
}

function makeRenderer(canvas, T, scene, camera) {
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true}) ||
                  canvas.getContext('webgl',{alpha:true,antialias:true});
  if (!context) return canvasRenderer(canvas,T,scene,camera);
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const sun=new T.DirectionalLight(0xffeed9,2.3);
  sun.position.set(-7,13,9);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-12,right:12,bottom:-11,top:11,near:1,far:40});
  sun.shadow.normalBias=.018;
  sun.shadow.bias=-.0002;
  scene.add(sun,new T.HemisphereLight(0xfff9ef,0xe2d6c3,1.48));
  const shadow=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.32}));
  shadow.rotation.x=-Math.PI/2;
  shadow.position.y=-.49;
  shadow.receiveShadow=true;
  scene.add(shadow);
  return {
    resize(w,h,dpr){renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);},
    draw(){renderer.render(scene,camera);}
  };
}


function initModel(T) {
  const section=$('#model'), canvas=$('#maquette');
  const controls=$$('.stages button');
  const notes=[
    'Каменная платформа соединяет террасу и бассейн.',
    'Стеклянные стены гостиной открывают вид на лес.',
    'Вынос второго этажа создаёт навес над террасой.',
    'Верхний свет над лестницей проходит через оба этажа.'
  ];
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-10,10,7,-7,.1,120);
  const levels=buildResidence(T,scene);
  const bottom=[0,.205,2.105,4.105];
  const state={progress:3,angle:0,spread:0};
  const explode=$('.explode');
  let expanded=false;
  let renderer,frame,drag,lastStage=-1,manual=null;
  function paint() {
    frame=0;
    if (!renderer) return;
    const value=state.progress;
    // The floors ease down on to the model along the vertical axis.
    for(let i=1;i<levels.length;i++) {
      const t=clamp((value-i+1-.09)/.88);
      const eased=t*t*(3-2*t);
      const floor=levels[i];
      floor.visible=t>.01;
      floor.position.y=bottom[i]+(1-eased)*1.25+state.spread*(i-1)*2.12;
      floor.scale.y=Math.max(.001,eased);
    }
    const a=state.angle+.96-value*.49;
    camera.zoom=1-state.spread*.26;
    camera.updateProjectionMatrix();
    const elevation=.527-value*.064+state.spread*.245;
    const y=1.62+value*.055+state.spread*2.35;
    camera.position.set(30*Math.sin(a),y+30*Math.tan(elevation),30*Math.cos(a));
    camera.lookAt(0,y,0);
    renderer.draw();
  }
  function queue() { if (!frame) frame=requestAnimationFrame(paint); }
  function resize() {
    if (!renderer) return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if (!(w && h)) return;
    const span=Math.max(14.2,(w>720?25.5:20.8)*h/w);
    Object.assign(camera,{top:span/2,bottom:-span/2,right:span*w/h/2,left:-span*w/h/2});
    camera.updateProjectionMatrix();
    renderer.resize(w,h,Math.min(devicePixelRatio||1,1.8));
    queue();
  }
  function boot() {
    if (renderer) return;
    renderer=makeRenderer(canvas,T,scene,camera);
    resize();
    new ResizeObserver(resize).observe(canvas);
    canvas.addEventListener('webglcontextrestored',resize);
  }
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      if(entries[0].isIntersecting){observer.disconnect();boot();}
    },{rootMargin:'800px'});
    observer.observe(section);
  } else boot();

  function label(index) {
    if(lastStage===index) return;
    lastStage=index;
    controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    $('#stageNote').textContent=notes[index];
    if(animate()) gsap.fromTo('#stageNote',{opacity:.3,y:6},{opacity:1,y:0,duration:.36,overwrite:true});
  }
  label(3);
  function setSpread(open) {
    if(open===expanded) return;
    expanded=open;
    explode.setAttribute('aria-pressed',String(open));
    explode.textContent=open?'Собрать дом':'Раздвинуть этажи';
    if(animate()) gsap.to(state,{spread:open?1:0,duration:.83,ease:'power3.inOut',onUpdate:queue,overwrite:'auto'});
    else {state.spread=open?1:0;queue();}
  }
  function stage(i,spread=false) {
    setSpread(spread);
    boot();
    manual=scrollY;
    label(i);
    if(animate()) gsap.to(state,{progress:i,duration:.48+Math.abs(i-state.progress)*.15,ease:'power2.inOut',overwrite:'auto',onUpdate:queue});
    else {state.progress=i;queue();}
  }
  controls.forEach((btn,i)=>btn.onclick=()=>stage(i));
  explode.onclick=()=>stage(3,!expanded);
  if (engine) {
    gsap.matchMedia().add('(prefers-reduced-motion:no-preference) and (min-height:641px)',()=>{

      const scrub={value:0};
      function follow() {
        if(manual!==null) return;
        state.progress=scrub.value;
        label(Math.round(scrub.value));
        queue();
      }
      follow();
      gsap.to(scrub,{value:3,ease:'none',onUpdate:follow,scrollTrigger:{
        trigger:section,start:'top top',end:'bottom bottom',scrub:.45,
        onUpdate(self) {
          if(manual!==null && Math.abs(scrollY-manual)>12) {
            manual=null;
            setSpread(false);
            gsap.killTweensOf(state,'progress');
          }
        }
      }});
      return ()=>{

        gsap.killTweensOf(state);
        state.progress=3;
        state.spread=0;
        setSpread(false);
        manual=null;
        label(3); queue();
      };
    });
  }
  function rotate(target) {
    boot();
    if(animate()) gsap.to(state,{angle:target,duration:.65,ease:'power3.out',overwrite:'auto',onUpdate:queue});
    else {state.angle=target;queue();}
  }
  $$('.turn').forEach(button=>button.onclick=()=>rotate(state.angle+Number(button.dataset.turn)*Math.PI/5));
  $('.reset').onclick=()=>rotate(0);
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home'].includes(e.key)) return;
    e.preventDefault();
    rotate(e.key==='Home'?0:state.angle+(e.key==='ArrowRight'?.36:-.36));
  });
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary) return;
    boot();
    if(engine) gsap.killTweensOf(state,'angle');
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,angle:state.angle,id:e.pointerId};
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId) return;
    state.angle=drag.angle-(e.clientX-drag.x)*Math.PI*2/Math.min(canvas.clientWidth,940);
    queue();
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
}
// Let the first photograph and type finish before requesting the model library.
function loadModel() {
  const script=document.createElement('script');
  script.src='vendor/three.min.js';
  script.onload=()=>initModel(window.THREE);
  script.onerror=()=>{
    $('#model').hidden=true;
    $$('a[href="#model"]').forEach(link=>link.hidden=true);
    if(engine) ScrollTrigger.refresh();
  };
  document.head.append(script);
}
if ('IntersectionObserver' in window) {
  const nearModel=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting) return;
    nearModel.disconnect();
    loadModel();
  },{rootMargin:'1800px'});
  nearModel.observe($('#model'));
} else loadModel();


// Compare the hand-drawn elevation and its reference at the same scale.
const trace=$('.trace'), range=$('input',trace);
$('.fins',trace).setAttribute('d',[[651,695,98,52,211,201],[517,552,144,133,242,234],[433,497,296,289,373,374]].map(([x,end,y,y2,z,z2])=>{
 let d='';
 for(let i=x;i<=end;i+=4){
  const u=(i-x)/(end-x);
  d+='M'+i+' '+(y+u*(y2-y))+'V'+(z+u*(z2-z));
 }
 return d;
}).join(''));
function alignDrawing(){
 trace.style.setProperty('--cut',range.value+'%');
 range.setAttribute('aria-valuetext',range.value+'% эскиза');
}
range.oninput=alignDrawing;
alignDrawing();
if(animate() && window.IntersectionObserver){
 const arrival=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  arrival.disconnect();
  if(range.value==='61' && document.activeElement!==range){
   gsap.fromTo(trace,{'--cut':'88%'},{'--cut':'61%',duration:1.55,ease:'power3.inOut'});
  }
 },{threshold:.28});
 arrival.observe(trace);
 for(const event of ['pointerdown','keydown','input'])range.addEventListener(event,()=>{gsap.killTweensOf(trace);alignDrawing()});
}
