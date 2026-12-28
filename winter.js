(() => {
  const home = document.querySelector('#home');
  if (!home) return;
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden','true');
  layer.className = 'winter';
  layer.innerHTML = `<style>
.winter{position:absolute;inset:76px 0 0;pointer-events:none;overflow:hidden;z-index:-1;background:radial-gradient(ellipse at 50% 0%,#598cff22,transparent 55%)}
.winter svg{position:absolute;top:0;width:100%;height:min(6vh,60px);overflow:visible}
.winter i{position:absolute;left:var(--x);top:var(--y);width:var(--size);height:var(--size);background:#e8f6ff;border-radius:50%;box-shadow:0 0 6px #9dcaff88;opacity:var(--alpha)}
.winter b{position:absolute;color:#ffdfaa;font:normal clamp(17px,2vw,34px) Georgia;text-shadow:0 0 14px #ffc87e}
@media(max-width:950px){.winter{inset-block-start:70px}}
@media(max-width:740px),(max-width:950px) and (max-height:500px){.winter{inset-block-start:64px}.winter svg{height:23px;width:200%}.winter i:nth-of-type(n+38){display:none}}
@media(prefers-reduced-motion:no-preference){
.winter i{top:-12px;animation:formSnow var(--speed) linear var(--delay) infinite}
.winter b,.winter circle{animation:formGlow 3s ease-in-out infinite alternate}
.winter circle:nth-child(odd),.winter b:nth-of-type(2){animation-delay:-3s}
@keyframes formSnow{50%{transform:translate(18px,51%)}100%{transform:translate(-12px,103%)}}
.winter i{height:100%;background:none;box-shadow:none}
.winter i:before{content:'';display:block;width:100%;height:var(--size);border-radius:50%;background:#eef9ff;box-shadow:0 0 5px #bde0ff99}
@keyframes formGlow{from{opacity:.55}to{opacity:1}}
}
</style><svg viewBox="0 0 1200 60" preserveAspectRatio="none">

</svg><b style="left:5%;top:30%">✦</b><b style="right:9%;top:45%;color:#badbff">✦</b><b style="left:36%;top:86%">✦</b>`;
  const svg = layer.querySelector('svg');
  svg.innerHTML = Array.from({length:4},(_,j)=>{
    let row = '<path d="M'+300*j+' 0 q150 78 300 0" fill="none" stroke="#91abd080" stroke-width="1.5"/>';
    for(let i=0;i<9;i++){
      const t=(i+.5)/9, x=300*(j+t), y=156*t*(1-t);
      const color=['#ffdb98','#a3ccff','#fff3d4'][(i+j)%3];
      row += `<circle cx="${x}" cy="${y+3}" r="3.6" fill="${color}" style="filter:drop-shadow(0 0 5px ${color})"/>`;
    }
    return row;
  }).join('');
  for(let n=0;n<85;n++){
    const dot=document.createElement('i');
    const r=Math.random;
    dot.style.cssText=`--x:${100*r()}%;--y:${100*r()}%;--size:${1+3*r()}px;--alpha:${.22+.56*r()};--speed:${10+16*r()}s;--delay:-${26*r()}s`;
    layer.append(dot);
  }
  home.querySelector('.art').after(layer);
})();