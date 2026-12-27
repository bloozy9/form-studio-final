const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav=$('#navLinks'),toggle=$('#menuBtn');
function menu(on){
 nav.classList.toggle('open',on);
 toggle.setAttribute('aria-expanded',on);
 toggle.textContent=on?'×':'☰';
 document.body.classList.toggle('menu-open',on);
}
toggle.onclick=()=>menu(!nav.classList.contains('open'));
nav.onclick=()=>menu(false);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);toggle.focus()}
});
const video=$('video');
if(reduced||window!==top||navigator.connection?.saveData){
 video.pause();video.remove();
}else{
 video.onplaying=()=>{video.playbackRate=.8;video.classList.add('playing')};
 video.querySelector('source').onerror=()=>video.remove();
}
function update(){
 $('#header').classList.toggle('scrolled',scrollY>45);
 $('#progress').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%';
}
addEventListener('scroll',update,{passive:true});update();
const modal=$('#serviceModal');
all('.service-card').forEach(card=>{
 card.onclick=()=>{
  $('#modalTitle').textContent=card.dataset.title;
  $('#modalText').textContent=card.dataset.description;
  modal.showModal();
 };
 card.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();card.click()}};
});
$('#modalClose').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
$('#modalLink').onclick=()=>{$('#service').value=$('#modalTitle').textContent;modal.close()};
$('.feature .btn').onclick=()=>$('#service').value='Индивидуальный проект';
all('.offer a').forEach(a=>a.onclick=()=>{
 const title=a.parentElement.querySelector('h3').innerText.replace(/\s+/g,' ');
 const select=$('#service');
 if(![...select.options].some(o=>o.value===title))select.add(new Option(title,title));
 select.value=title;
});
$('#contactForm').onsubmit=e=>{
 e.preventDefault();
 const data=new FormData(e.target);
 const note=e.target.querySelector('.form-note');
 note.setAttribute('role','status');
 note.textContent='Демо · заявка подготовлена, данные не отправлены.';
 let output=$('#draft');
 if(!output){
  output=document.createElement('textarea');output.id='draft';output.readOnly=true;
  output.setAttribute('aria-label','Текст заявки');note.after(output);
 }
 output.value=['Имя','Контакт','Услуга','Комментарий'].map((k,i)=>k+': '+data.get(['name','phone','service','message'][i])).join('\n');
 output.select();
};
const track=$('#galleryTrack'),frames=all('.gallery-card'),reel=$('#reel');
let index=0,interval;
function show(i){
 index=(i+frames.length)%frames.length;
 const card=frames[index],img=reel.querySelector('img');
 img.src=card.querySelector('img').src;
 img.alt=card.querySelector('img').alt;
 reel.querySelector('span').textContent='0'+(index+1)+' / '+card.querySelector('h3').textContent;
 if(!reduced)img.animate([{transform:'scale(1.09)',opacity:.5},{transform:'scale(1)',opacity:1}],{duration:3500,easing:'ease-out'});
}
function play(on){
 clearInterval(interval);
 interval=on?setInterval(()=>show(index+1),4000):null;
 $('#pause').textContent=on?'Пауза':'Старт';
}
function openSeries(i){reel.showModal();show(i);play(!reduced)}
$('#play').onclick=()=>openSeries(0);
$('#pause').onclick=()=>play(!interval);
$('#exit').onclick=()=>reel.close();
reel.onclose=()=>play(false);
reel.onkeydown=e=>{if(e.key==='ArrowRight')$('#forward').click();if(e.key==='ArrowLeft')$('#back').click()};
frames.forEach((card,i)=>{
 card.tabIndex=0;card.setAttribute('role','button');
 card.onclick=()=>openSeries(i);
 card.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();card.click()}};
});
for(const dir of [-1,1]){
 $(dir>0?'#forward':'#back').onclick=()=>{play(false);show(index+dir)};
 $(dir>0?'#next':'#prev').onclick=()=>{
  const edge=track.scrollWidth-track.clientWidth;
  let left=track.scrollLeft+dir*(frames[1].offsetLeft-frames[0].offsetLeft);
  if(dir>0&&track.scrollLeft>=edge-2)left=0;
  if(dir<0&&track.scrollLeft<2)left=edge;
  track.scrollTo({left,behavior:reduced?'instant':'smooth'});
 };
}
all('.counter').forEach(el=>el.textContent=el.dataset.target);
if(!reduced&&window.gsap&&window.ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger);
 gsap.from('.hero-title',{clipPath:'inset(100% 0 0)',y:36,duration:1.15,ease:'power3.out'});
 gsap.from('.lead>*',{opacity:0,y:20,stagger:.09,duration:.72,delay:.35});
 gsap.to('.hero-bg,.hero-video',{yPercent:16,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
 all('.js-reveal').forEach(el=>gsap.from(el,{opacity:0,y:32,duration:.8,clearProps:'transform,opacity',scrollTrigger:{trigger:el,start:'top 94%',once:true}}));
 all('.intro-photo,.feature-bg').forEach(el=>gsap.from(el,{clipPath:'inset(0 75% 0 0)',duration:1.25,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 85%',once:true}}));
 all('.counter').forEach(el=>gsap.from(el,{innerText:0,snap:{innerText:1},duration:1.25,onComplete:()=>el.textContent=el.dataset.target,scrollTrigger:{trigger:el,once:true}}));
}
