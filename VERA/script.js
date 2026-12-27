const $=s=>document.querySelector(s)
document.querySelectorAll('.slider').forEach(slider=>{
 const photos=slider.querySelectorAll('img')
 let current=0
 slider.querySelectorAll('.bar button').forEach((btn,i)=>btn.onclick=()=>{
  photos[current].classList.remove('on')
  current=(current+(i?1:-1)+photos.length)%photos.length
  photos[current].classList.add('on')
  slider.querySelector('small').textContent='0'+(current+1)+'　 /　 03'
 })
})
if(!matchMedia('(prefers-reduced-motion: reduce)').matches && window.IntersectionObserver){
 const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  target.animate([{clipPath:'inset(0 0 100% 0)',transform:'translateY(14px)'},{clipPath:'inset(0)',transform:'none'}],{duration:850,easing:'cubic-bezier(.2,.8,.2,1)'})
  reveal.unobserve(target)
 }))
 document.querySelectorAll('h2,#about img,.gallery').forEach(el=>reveal.observe(el))
}
let floor=5,rooms=2,favorites=[]
try{favorites=JSON.parse(localStorage.vera||'[]').filter(i=>Number.isInteger(i)&&i>=1&&i<=24)}catch{}
const house=$('#house'),orbit=$('input'),[down,up]=document.querySelectorAll('.level button'),types=document.querySelectorAll('#types button')
// Orthographic projection with the camera above the surrounding street.
function render(){
 const angle=orbit.value*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
 function point(x,y,z){return [(x*c-z*s).toFixed(1),(132-y+(x*s+z*c)*.48).toFixed(1)].join(',')}
 function poly(fill,...points){return '<polygon fill="'+fill+'" points="'+points.map(p=>point(...p)).join(' ')+'"/>'}
 function slab(y,w,d,h,light,side,top){
  const edge=s<0?-w:w
  return poly(side,[edge,y,-d],[edge,y,d],[edge,y+h,d],[edge,y+h,-d])+poly(light,[-w,y,d],[w,y,d],[w,y+h,d],[-w,y+h,d])+poly(top,[-w,y+h,-d],[w,y+h,-d],[w,y+h,d],[-w,y+h,d])
 }
 let html=slab(-5,162,100,5,'#aa9982','#857463','#d2c4ae')
 for(let f=1;f<=8;f++){
  const y=(f-1)*34,on=f===floor,w=f===8?111:135,d=f===8?53:73
  html+='<g data-floor="'+f+'">'+slab(y,w+8,d+8,5,on?'#ae5726':'#c6af90',on?'#854422':'#97816b',on?'#ffcd84':'#efe1ca')
  function face(side,n){
   const size=side?d:w,step=2*size/n
   function rect(a,b,l,h,color){
    const p=(u,v)=>side?[s<0?-w:w,y+v,u]:[u,y+v,d]
    return poly(color,p(a,l),p(b,l),p(b,h),p(a,h))
   }
   let result=rect(-size,size,5,34,on?'#9c481c':side?'#413933':'#64584f')
   for(let j=0;j<n;j++){
    const a=-size+j*step,b=a+step
    result+=rect(a+1,b-1,6,32,on?['#ffc575','#ffe2ad','#e99b53'][j%3]:['#817568','#aa9984','#655f57','#b7ab95'][(f*3+j*j+j%3)%4])
    result+=rect(a+1,b-1,23,32,on?'#eca359':side?'#504842':'#72695d')
    if(j%3===0)result+=rect(a,a+6,5,34,on?'#ffe9c2':side?'#a48e74':'#eddac0')
   }
   return result+rect(-size,size,6,14,on?'#ffbe7399':'#413b3655')+rect(-size,size,14,15,on?'#fff5cd':'#e5d4bd')
  }
  html+=face(true,9)+face(false,15)+slab(y+33,w+8,d+8,2,on?'#fcab60':'#f8ead2','#a38668','#e6d8bf')+'</g>'
 }
 house.innerHTML=html+'<g pointer-events="none">'+slab(273,72,30,10,'#c4b397','#8a7662','#f8edd7')+'</g>'
}
let start
house.onpointerdown=e=>{
 start={x:e.clientX,angle:+orbit.value,f:+e.target.closest('g')?.dataset.floor}
 house.setPointerCapture(e.pointerId)
}
house.onpointermove=e=>{
 if(!start||Math.abs(e.clientX-start.x)<4)return
 start.f=0
 orbit.value=start.angle+(e.clientX-start.x)*.45
 render()
}
house.onpointercancel=()=>start=null
house.onpointerup=()=>{if(start?.f){floor=start.f;update()}start=null}
orbit.oninput=render
down.onclick=()=>{floor--;update()}
up.onclick=()=>{floor++;update()}
types.forEach((b,i)=>b.onclick=()=>{rooms=i+1;update()})
const area=r=>[0,42,68,96][r]
const number=()=>(floor-1)*3+rooms
function plan(){
 const w=rooms===1?202:326,bed=rooms===3?87:125
 let lines='M0 106H63M87 106H202M106 106V132M106 154V200M0 14H44V60H0'
 let labels=[[w/2,85,'Кухня-гостиная'],[52,168,'Прихожая'],[150,168,'Санузел']]
 let furniture='<rect x="15" y="115" width="60" height="13"/><rect x="117" y="181" width="75" height="12" rx="6"/><circle cx="87" cy="48" r="20"/><rect x="124" y="20" width="63" height="26" rx="5"/>'
 if(rooms>1){
  lines+='M202 0V68M202 90V200'
  if(rooms===3){lines=lines.replace('H202M106','H106M106').replace('M202 90V200','M202 90V110M202 133V200').replace('V132M106 154V200','V159M106 179V200M106 139H202')+'M202 100H326'}
  for(let i=0;i<rooms-1;i++){
   let y=i*100+(rooms===2?47:0)
   furniture+='<g transform="translate(246 '+(y+10)+')"><rect width="68" height="48"/><path d="M53 0V48M53 24H68"/></g>'
   labels.push([264,y+bed-8,i?'Детская':'Спальня'])
  }
  labels[0][0]=101
 }
 $('#scheme').innerHTML='<g transform="translate('+((360-w)/2)+' 12)"><g fill="none" stroke="#ad9880">'+furniture+'</g><g stroke="#463e34" fill="none"><rect width="'+w+'" height="200" stroke-width="5"/><path d="'+lines+'" stroke-width="3"/><path d="M20 0H180 M44 200H70 M'+w+' 20v38" stroke="#f6f3eb" stroke-width="6"/><path d="M20 0H180 M'+w+' 20v38"/></g>'+labels.map(([x,y,t])=>'<text text-anchor="middle" font-size="10" x="'+x+'" y="'+y+'">'+t+'</text>').join('')+'</g>'
}
function update(){
 $('output').textContent=floor+' этаж из 8'
 down.disabled=floor===1;up.disabled=floor===8
 types.forEach((b,i)=>b.setAttribute('aria-pressed',rooms===i+1))
 $('.plan h3').textContent='№ '+number()+'　·　'+area(rooms)+' м²'
 $('#price').textContent=(area(rooms)*(580000+floor*12000)).toLocaleString('ru-RU')+' ₽'
 plan();render();sync()
}
function sync(){
 const active=favorites.includes(number())
 $('#like').textContent=active?'♥　Убрать из избранного':'♡　В избранное'
 $('#count').textContent=favorites.length
 try{localStorage.vera=JSON.stringify(favorites)}catch{}
}
$('#like').onclick=()=>{
 const id=number()
 favorites=favorites.includes(id)?favorites.filter(n=>n!==id):[...favorites,id]
 sync()
}
const dialog=$('dialog')
function list(){
 $('#list').textContent=favorites.length?'':'Здесь появятся выбранные квартиры.'
 favorites.forEach(id=>{
  const f=Math.ceil(id/3),r=(id-1)%3+1,row=document.createElement('div')
  row.innerHTML='<button>№ '+id+' · '+f+' этаж · '+area(r)+' м² ↗</button><button aria-label="Убрать квартиру '+id+'">×</button>'
  row.firstChild.onclick=()=>{floor=f;rooms=r;update();dialog.close();$('#choose').scrollIntoView();types[r-1].focus({preventScroll:true})}
  row.lastChild.onclick=()=>{favorites=favorites.filter(n=>n!==id);sync();list();$('.close').focus()}
  $('#list').append(row)
 })
}
$('#saved').onclick=()=>{list();dialog.showModal()}
$('.close').onclick=()=>dialog.close()
update()
