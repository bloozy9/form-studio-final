(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const mobile = innerWidth < 800 || !fine;

  const F = [
    { n: 'Amber Void', c: 0xe0a24a, t: 'Янтарь, ладан, чёрная ваниль', p: '14 800 ₽', d: 'Тёплое ядро в холодной оправе. Дым и смола раскрываются через час.', top: ['Бергамот', 'Розовый перец'], heart: ['Ладан', 'Ирис'], base: ['Серый янтарь', 'Чёрная ваниль', 'Ветивер'] },
    { n: 'Glass Iris', c: 0x9db8e8, t: 'Ирис, металл, белый мускус', p: '13 600 ₽', d: 'Пудровый ирис и холодный металл, как отражение в стекле.', top: ['Кардамон', 'Озон'], heart: ['Ирис', 'Фиалковый лист'], base: ['Белый мускус', 'Кедр'] },
    { n: 'Ash Chrome', c: 0xb7b2a8, t: 'Пепел, ветивер, кожа', p: '14 200 ₽', d: 'Сухой дым над остывшим металлом. Лаконичный и плотный.', top: ['Можжевельник', 'Чёрный перец'], heart: ['Кожа', 'Ветивер'], base: ['Дымный гваяк', 'Амбра'] },
    { n: 'Night Rose', c: 0xa23a52, t: 'Роза, шафран, дым', p: '15 400 ₽', d: 'Тёмная роза, обожжённая шафраном. Самый тёплый аромат дома.', top: ['Шафран', 'Мандарин'], heart: ['Дамасская роза', 'Пачули'], base: ['Ладан', 'Кашмеран'] }
  ];

  let cur = 0;
  let tab = 'top';
  let cart = 0;
  let setColor = () => {};

  /* UI */

  const list = $('#list');

  F.forEach((f, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'row';
    b.style.setProperty('--c', '#' + f.c.toString(16).padStart(6, '0'));
    b.innerHTML = `<span class="rn">${f.n}</span><span class="rt">${f.t}</span><span class="rp">${f.p}</span>`;
    b.addEventListener('click', () => pick(i));
    list.append(b);
  });

  const P = {
    x: 0,
    y: 0,
    s: 1,
    rot: 0,
    kick: 0,
    tilt: 0
  };

  function reveal(el) {
    if(rm || !el.animate) return;
    el.getAnimations().forEach(a=>a.cancel());
    el.animate([{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
      {duration:460,easing:'cubic-bezier(.2,.8,.2,1)'});
  }
  $$('[data-step]').forEach(b=>b.onclick=()=>pick((cur+Number(b.dataset.step)+F.length)%F.length));
  $('.tabs').onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const tabs=$$('.tabs button');
    const next=tabs[(tabs.indexOf(e.target)+(e.key==='ArrowRight'?1:2))%3];
    next.focus();next.click();
  };
  function render() {
    const f = F[cur];

    $$('.row').forEach((r, i) => {
      r.setAttribute('aria-pressed', i === cur);
    });

    $('#number').textContent='0'+(cur+1)+' / 04   ·   50 мл';
    $('#scent').textContent=f.n;
    $('#accord').textContent=f.t;
    $('#dName').textContent = f.n;
    $('#dDesc').textContent = f.d;
    $('#dPrice').textContent = f.p;
    $('#notes').innerHTML = f[tab].map(x => `<li>${x}</li>`).join('');

    $$('.tabs button').forEach(b => {
      b.setAttribute('aria-selected', b.dataset.tab === tab);
    });

    document.documentElement.style.setProperty(
      '--am',
      '#' + (cur === 3 ? 0xd9566f : f.c).toString(16).padStart(6, '0')
    );
  }

  function pick(i) {
    if(i===cur)return;
    $('#addBtn').textContent='Добавить в корзину';
    cur = i;
    tab='top';
    ['#scent','#accord','#notes','#dName','#dDesc'].forEach(sel=>reveal($(sel)));
    render();
    setColor(F[i].c, F[i].n);

    if (window.gsap && !rm) {
      gsap.to(P, {
        kick: Math.round(P.kick/(2*Math.PI))*Math.PI*2 + Math.PI*2,
        duration: 1.16,
        ease: 'power3.inOut',
        overwrite: 'auto'
      });
    }
  }

  $$('.tabs button').forEach(b => {
    b.addEventListener('click', () => {
      tab = b.dataset.tab;
      reveal($('#notes'));
      render();
    });
  });

  render();

 /* CART */

const toast = $('#toast');
let tt, resetAdd;

const cartItems = new Map();

function say(message) {
  toast.textContent = message;
  toast.classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => toast.classList.remove('on'), 2200);
}

const drawer = $('#cartDrawer');
const overlay = $('#cartOverlay');

const formatPrice = value =>
  value.toLocaleString('ru-RU') + ' ₽';

function updateCart() {
  const totalCount = [...cartItems.values()]
    .reduce((sum, item) => sum + item.qty, 0);

  const totalPrice = [...cartItems.values()]
    .reduce((sum, item) => sum + item.price * item.qty, 0);

  $('#cartN').textContent = totalCount;
  $('#cartTotalN').textContent = totalCount;
  $('#cartSum').textContent = formatPrice(totalPrice);

  if (!totalCount) {
    $('#cartItems').innerHTML =
      '<p class="cart-empty">Ваша корзина пока пуста.</p>';
    $('#cartCheckout').disabled = true;
    return;
  }

  $('#cartCheckout').disabled = false;

  $('#cartItems').innerHTML = [...cartItems.entries()]
    .map(([id, item]) => `
      <article class="cart-item">
        <div class="cart-item-color"
          style="--item-color:#${F[id].c.toString(16).padStart(6, '0')}">
        </div>

        <div class="cart-item-info">
          <strong>${item.name}</strong>
          <span>${formatPrice(item.price)}</span>

          <div class="cart-quantity">
            <button type="button" data-minus="${id}">−</button>
            <span>${item.qty}</span>
            <button type="button" data-plus="${id}">+</button>
          </div>
        </div>

        <button type="button" class="cart-remove"
          data-remove="${id}" aria-label="Удалить">×</button>
      </article>
    `).join('');
}

function openCart() {
  toggleMenu(false);
  drawer.inert=false;
  $('#cartClose').focus({preventScroll:true});
  drawer.classList.add('open');
  overlay.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('cart-open');

  if (lenis) lenis.stop();
}

function closeCart() {
  drawer.inert=true;
  $('#cartBtn').focus({preventScroll:true});
  drawer.classList.remove('open');
  overlay.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('cart-open');

  if (lenis && !menu.classList.contains('open')) lenis.start();
}

$('#addBtn').addEventListener('click', () => {
  if (!cartItems.has(cur)) {
    cartItems.set(cur, {
      name: F[cur].n,
      price: Number(F[cur].p.replace(/[^\d]/g, '')),
      qty: 0
    });
  }

  cartItems.get(cur).qty++;
  updateCart();
  reveal($('#cartN'));
  $('#addBtn').textContent='Добавлено · '+cartItems.get(cur).qty+' шт.';
  clearTimeout(resetAdd);
  resetAdd=setTimeout(()=>$('#addBtn').textContent='Добавить в корзину',1500);
  say(F[cur].n + ' добавлен в корзину');
});

$('#cartBtn').addEventListener('click', openCart);
$('#cartClose').addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);

$('#cartItems').addEventListener('click', e => {
  const minus = e.target.closest('[data-minus]');
  const plus = e.target.closest('[data-plus]');
  const remove = e.target.closest('[data-remove]');

  if (minus) {
    const id = Number(minus.dataset.minus);
    const item = cartItems.get(id);

    if (item) {
      item.qty--;
      if (item.qty <= 0) cartItems.delete(id);
    }
  }

  if (plus) {
    const item = cartItems.get(Number(plus.dataset.plus));
    if (item) item.qty++;
  }

  if (remove) {
    cartItems.delete(Number(remove.dataset.remove));
  }

  updateCart();
});

$('#cartCheckout').addEventListener('click', () => {
  const summary = [...cartItems.values()]
    .map(item => `${item.name} — ${item.qty} шт.`)
    .join(', ');

  $('#orderFor').textContent = 'Заказ: ' + summary;
  $('#ok').textContent = '';

  closeCart();
  $('#order h3').textContent='Ваш заказ';
  $('#order').showModal();
});

updateCart();

  /* ORDER */

  const dlg = $('#order');

  $$('[data-order]').forEach(b => {
    b.addEventListener('click', () => {
      $('#orderFor').textContent = 'Аромат: ' + F[cur].n;
      $('#ok').textContent = '';
      $('#order h3').textContent='Образец 2 мл';
      dlg.showModal();
    });
  });

  $('#cancel').addEventListener('click', () => dlg.close());

  $('#orderForm').addEventListener('submit', e => {
    e.preventDefault();
    $('#ok').textContent = 'Заявка заполнена. Это демонстрация, письмо не отправлено.';
    $('#email').value = '';
  });

  /* LENIS */

  let lenis = null;

  if (window.Lenis && !rm) {
    lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2
    });

    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) {
        lenis.raf(t);
        requestAnimationFrame(raf);
      })(0);
    }
  }

  /* MENU */

  const menu = $('#menu');
  const mb = $('#menuBtn');

  function toggleMenu(open) {
    menu.classList.toggle('open', open);
    mb.setAttribute('aria-expanded', open);
    mb.textContent = open ? 'Закрыть' : 'Меню';

    if (lenis) {
      open ? lenis.stop() : lenis.start();
    }

    document.body.style.overflow = !lenis && open ? 'hidden' : '';
  }

  mb.addEventListener('click', () => {
    toggleMenu(!menu.classList.contains('open'));
  });

  addEventListener('keydown', e => {
    if(e.key==='Escape'){
      if(drawer.classList.contains('open'))closeCart();
      else if(menu.classList.contains('open'))toggleMenu(false);
    }
  });

  $$('[data-link]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();

      const el = $(a.getAttribute('href'));
      if (!el) return;

      toggleMenu(false);

      setTimeout(() => {
        if (lenis) {
          lenis.scrollTo(el, { duration: 1.5 });
        } else {
          el.scrollIntoView({
            behavior: rm ? 'auto' : 'smooth'
          });
        }
      }, 60);
    });
  });

 /* CUSTOM CURSOR */

if (fine) {
  document.documentElement.classList.add('cc');

  const d = $('#cd');
  const r = $('#cr');
  const orderDialog = $('#order');

  let x = innerWidth / 2;
  let y = innerHeight / 2;
  let rx = x;
  let ry = y;

  // Перенос курсора в верхний слой браузера
  orderDialog.addEventListener('beforetoggle', e => {
    if (e.newState === 'open') {
      orderDialog.appendChild(d);
      orderDialog.appendChild(r);
    }
  });

  orderDialog.addEventListener('close', () => {
    document.body.appendChild(d);
    document.body.appendChild(r);
  });

  addEventListener('pointermove', e => {
    x = e.clientX;
    y = e.clientY;

    d.style.transform = `translate(${x}px,${y}px)`;
  });

  (function loop() {
    rx += (x - rx) * 0.16;
    ry += (y - ry) * 0.16;

    r.style.transform = `translate(${rx}px,${ry}px)`;

    requestAnimationFrame(loop);
  })();

  document.addEventListener('pointerover', e => {
    r.classList.toggle(
      'big',
      !!e.target.closest('a,button,input')
    );
  });
}

  /* THREE.JS */

  const cv = $('#gl');
  const halo = $('.halo');

  let R, S, C, pivot, bottle, pts;
  let amber, pool;
  let modelLiquidMaterials = [];

  if (window.THREE && (cv.getContext("webgl2",{alpha:true,antialias:!mobile}) || cv.getContext("webgl",{alpha:true,antialias:!mobile}))) {
    R = new THREE.WebGLRenderer({
      canvas: cv,
      antialias: !mobile,
      alpha: true,
      powerPreference: 'high-performance'
    });

    R.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
    R.toneMapping = THREE.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.04;
    R.outputEncoding = THREE.sRGBEncoding;

    S = new THREE.Scene();
    C = new THREE.PerspectiveCamera(32, 1, 0.1, 50);

    /* REFLECTION ENVIRONMENT */

    const E = new THREE.Scene();

    E.add(new THREE.Mesh(
      new THREE.BoxGeometry(30, 30, 30),
      new THREE.MeshBasicMaterial({
        color: 0x07080b,
        side: THREE.BackSide
      })
    ));

    [
      [0xffffff, -9, 2, 3, 0.7, 10, 6],
      [0xbfd0ff, 9, 1, -2, 0.7, 8, 6],
      [0xffb050, 0, -8, 2, 10, 0.7, 6],
      [0xffffff, 0, 9, 0, 12, 0.7, 5],
      [0xffffff, 0, 0, -10, 8, 3, 0.5],
      [0xfff0d8, -4, 6, 6, 6, 0.5, 4],
      [0x9db0ff, 5, -3, 6, 0.5, 6, 4],
      [0xffffff, 3, 5, -7, 7, 0.6, 2]
    ].forEach(([c, x, y, z, w, h, d]) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshBasicMaterial({ color: c })
      );
      m.position.set(x, y, z);
      E.add(m);
    });

    const pmrem = new THREE.PMREMGenerator(R);
    S.environment = pmrem.fromScene(E, 0.03).texture;
    pmrem.dispose();

    /* GEOMETRY HELPERS */

    const rr = (w, h, r) => {
      const s = new THREE.Shape();
      const x = -w / 2;
      const y = -h / 2;

      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y);
      s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r);
      s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h);
      s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r);
      s.quadraticCurveTo(x, y, x + r, y);
      return s;
    };

    const ex = (w, h, r, d, b) => {
      const g = new THREE.ExtrudeGeometry(rr(w, h, r), {
        depth: d,
        bevelEnabled: true,
        bevelThickness: b,
        bevelSize: b,
        bevelSegments: mobile ? 2 : 5,
        curveSegments: mobile ? 6 : 12
      });
      g.translate(0, 0, -d / 2);
      return g;
    };

    /* MATERIALS */

    const glassMat = mobile
      ? new THREE.MeshPhysicalMaterial({
          color: 0xe6ecf5,
          roughness: 0.03,
          transparent: true,
          opacity: 0.32,
          envMapIntensity: 2.2,
          clearcoat: 1
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xf4f7ff,
          roughness: 0.02,
          transmission: 1,
          ior: 1.52,
          envMapIntensity: 2.4,
          clearcoat: 1,
          clearcoatRoughness: 0.03
        });

    const baseMat = glassMat.clone();
    if (!mobile) baseMat.color.set(0xdde6f5);

    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xa9bad0,
      metalness: 0.6,
      roughness: 0,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
      depthWrite: false,
      envMapIntensity: 2.6
    });

    const liqMat = new THREE.MeshPhysicalMaterial({
      color: F[0].c,
      emissive: F[0].c,
      emissiveIntensity: 0.35,
      roughness: 0.1,
      clearcoat: 1,
      envMapIntensity: 1.2
    });

    const levelMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.55,
      roughness: 0.1
    });

    const tubeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.1,
      transparent: true,
      opacity: 0.55
    });

    const chrome = new THREE.MeshStandardMaterial({
      color: 0xdfe3ea,
      metalness: 1,
      roughness: 0.1,
      envMapIntensity: 2
    });

    const gold = new THREE.MeshStandardMaterial({
      color: 0xe0a24a,
      metalness: 1,
      roughness: 0.22,
      envMapIntensity: 1.5
    });

    const dark = new THREE.MeshStandardMaterial({
      color: 0x0a0b0d,
      metalness: 0.8,
      roughness: 0.35,
      envMapIntensity: 1.2
    });

    const lathe = (points, mat) => new THREE.Mesh(
      new THREE.LatheGeometry(
        points.map(p => new THREE.Vector2(p[0], p[1])),
        mobile ? 24 : 56
      ),
      mat
    );

    /* BOTTLE */

    pivot = new THREE.Group();
    bottle = new THREE.Group();

    pivot.add(bottle);
    S.add(pivot);

    bottle.position.y = -0.45;

    const put = (m, x, y, z) => {
      m.position.set(x, y, z);
      bottle.add(m);
      return m;
    };

    const bodyG = ex(1.28, 1.5, 0.28, 0.52, 0.1);

    put(new THREE.Mesh(bodyG, glassMat), 0, 0.1, 0);
    put(new THREE.Mesh(bodyG, edgeMat), 0, 0.1, 0).scale.setScalar(0.985);

    put(new THREE.Mesh(ex(1.4, 0.24, 0.12, 0.64, 0.05), baseMat), 0, -0.75, 0);
    put(new THREE.Mesh(ex(1.34, 0.04, 0.05, 0.58, 0.02), chrome), 0, -0.88, 0);
    put(new THREE.Mesh(ex(0.84, 0.14, 0.08, 0.36, 0.05), glassMat), 0, 1.01, 0);

    put(new THREE.Mesh(ex(1.02, 1.06, 0.22, 0.3, 0.05), liqMat), 0, -0.12, 0);
    put(new THREE.Mesh(ex(0.98, 0.02, 0.008, 0.26, 0.01), levelMat), 0, 0.465, 0);

    put(new THREE.Mesh(
      new THREE.CylinderGeometry(0.013, 0.013, 1.6, 8),
      tubeMat
    ), 0.2, 0.22, 0);

    put(lathe([
      [0, 0], [0.2, 0], [0.2, 0.22],
      [0.25, 0.24], [0.25, 0.3], [0, 0.3]
    ], chrome), 0, 1, 0);

    const collar = put(new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.03, 12, mobile ? 32 : 56),
      gold
    ), 0, 1.2, 0);
    collar.rotation.x = Math.PI / 2;

    put(lathe([
      [0, 0], [0.3, 0], [0.34, 0.03],
      [0.34, 0.09], [0.32, 0.11],
      [0.32, 0.46], [0.34, 0.48],
      [0.34, 0.55], [0.3, 0.6], [0, 0.6]
    ], chrome), 0, 1.22, 0);

    put(new THREE.Mesh(
      new THREE.CylinderGeometry(0.322, 0.322, 0.03, mobile ? 24 : 48),
      dark
    ), 0, 1.5, 0);

    /* LABEL */

    const lc = document.createElement('canvas');
    lc.width = 656;
    lc.height = 464;

    const lx = lc.getContext('2d');
    const lt = new THREE.CanvasTexture(lc);
    lt.anisotropy = 4;

   
const drawLabel = name => {
  lx.clearRect(0, 0, 656, 464);

  lx.fillStyle='rgba(12,9,7,.94)';
  lx.fillRect(22,28,612,414);
  lx.strokeStyle='#c9a875';lx.lineWidth=3;
  lx.strokeRect(32,38,592,394);
  const goldText = lx.createLinearGradient(0, 100, 0, 390);
  goldText.addColorStop(0, '#fff0c9');
  goldText.addColorStop(0.45, '#d6a65e');
  goldText.addColorStop(1, '#9b713b');

  lx.textAlign = 'center';
  lx.textBaseline = 'alphabetic';

  if ('letterSpacing' in lx) lx.letterSpacing = '12px';

  lx.fillStyle = goldText;
  lx.font = '300 76px Unbounded, sans-serif';
  lx.fillText('NOCTRA', 328, 185);

  if ('letterSpacing' in lx) lx.letterSpacing = '5px';

  lx.fillStyle = '#d6b77f';
  lx.font = '300 25px Unbounded, sans-serif';
  lx.fillText(name.toUpperCase(), 328, 260);

  lx.fillStyle = goldText;
  lx.fillRect(298, 295, 60, 2);

  if ('letterSpacing' in lx) lx.letterSpacing = '4px';

  lx.fillStyle = '#c9a875';
  lx.font = '300 17px Unbounded, sans-serif';
  lx.fillText('EAU DE PARFUM', 328, 355);
  lx.fillText('50 ML', 328, 390);

  if ('letterSpacing' in lx) lx.letterSpacing = '0px';

  lt.needsUpdate = true;
};


    drawLabel(F[0].n);

    if (document.fonts) {
      document.fonts.load('200 80px Unbounded')
        .then(() => drawLabel(F[cur].n))
        .catch(() => {});
    }

    const nc = document.createElement('canvas');
    nc.width = nc.height = 256;

    {
      const g = nc.getContext('2d');
      const im = g.createImageData(256, 256);

      for (let i = 0; i < im.data.length; i += 4) {
        const v = 110 + Math.random() * 110 | 0;
        im.data[i] = v;
        im.data[i + 1] = v;
        im.data[i + 2] = v;
        im.data[i + 3] = 255;
      }

      g.putImageData(im, 0, 0);
    }


const labelMaterial = new THREE.MeshBasicMaterial({
  map: lt,
  transparent: true,
  depthWrite: false,
  side: THREE.FrontSide,
  toneMapped: false
});

const labelPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(0.84, 0.58),
  labelMaterial
);

labelPlane.position.set(0, -0.02, 0.376);
labelPlane.renderOrder = 5;
bottle.add(labelPlane);


    /* LIGHT POOL */

    const gc = document.createElement('canvas');
    gc.width = gc.height = 128;

    {
      const g = gc.getContext('2d');
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255,255,255,.9)');
      r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    }

    pool = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(gc),
        color: F[0].c,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );

    pool.position.y = -1.39;
    pool.rotation.x = -Math.PI / 2;
    pivot.add(pool);

    /* EXTERNAL GLB */

    const MODEL = {
      url: 'assets/models/noctra-bottle.glb',
      height: 2.74,
      bottom: -0.92,
      rotY: 0
    };

    const kindOf = m => {
      const mt = m.material;
      const n = ((m.name || '') + ' ' + ((mt && mt.name) || '')).toLowerCase();

      if (/liquid|perfume|fluid|juice|serum|water|вода|жидк/.test(n)) return 'liquid';
      if (/glass|crystal|стекл/.test(n)) return 'glass';
      if (/label|sticker|этикет/.test(n)) return 'label';
      if (/gold|brass|ring|collar|кольц/.test(n)) return 'gold';
      if (/cap|lid|chrome|metal|steel|nozzle|neck|крышк/.test(n)) return 'metal';

      if (mt && (mt.transmission > 0 || (mt.transparent && mt.opacity < 0.95))) return 'glass';
      if (mt && mt.metalness > 0.8) return 'metal';

      return 'other';
    };

    const useModel = gltf => {
      const model = gltf.scene || (gltf.scenes && gltf.scenes[0]);
      if (!model) throw new Error('GLB has no scene');

      const holder = new THREE.Group();
      const found = {};
      const removeMeshes = [];

      holder.add(model);

      model.traverse(o => {
        if (!o.isMesh) return;

        const materialNames = (Array.isArray(o.material) ? o.material : [o.material])
          .map(m => m?.name || '')
          .join(' ');

        const fullName = `${o.name || ''} ${materialNames}`.toLowerCase();

        if (/shadowmatte|shadow.?plane|ground|floor|typemesh3|capblack|capplastic/.test(fullName)) {
          removeMeshes.push(o);
          return;
        }

        const k = kindOf(o);
        found[k] = (found[k] || 0) + 1;

        const original = o.material;
        const sourceMaterials = Array.isArray(original) ? original : [original];

        if (k === 'liquid') {
          const replacements = sourceMaterials.map(src => {
            const mat = (src || new THREE.MeshPhysicalMaterial()).clone();

            if (mat.color) mat.color.setHex(F[cur].c).convertSRGBToLinear().multiplyScalar(.32);

            if (mat.emissive) {
              mat.emissive.copy(mat.color);
              mat.emissiveIntensity = 0.095;
            }

            if ('metalness' in mat) mat.metalness = .33;
            if ('roughness' in mat) mat.roughness = 0.13;

            mat.transparent = false;
            mat.opacity = 1;
            mat.needsUpdate = true;

            modelLiquidMaterials.push(mat);
            return mat;
          });

          o.material = Array.isArray(original) ? replacements : replacements[0];
        } else {
          sourceMaterials.forEach(mat => {
            if (mat && 'envMapIntensity' in mat) {
              mat.envMapIntensity = k === 'glass' ? 1.8 : 1.2;
            }
          });
        }
      });

      removeMeshes.forEach(o => {
        if (o.parent) o.parent.remove(o);
      });

      model.position.set(0, 0, 0);
      model.rotation.y = MODEL.rotY;
      model.updateMatrixWorld(true);

      let box = new THREE.Box3().setFromObject(model);
      let size = box.getSize(new THREE.Vector3());

      if (!isFinite(size.y) || size.y <= 0) {
        throw new Error('GLB has empty bounds');
      }

      if (size.z > size.y * 1.3 && size.z > size.x) {
        model.rotation.x = -Math.PI / 2;
        model.updateMatrixWorld(true);
        box = new THREE.Box3().setFromObject(model);
        size = box.getSize(new THREE.Vector3());
      }

      const center = box.getCenter(new THREE.Vector3());
      model.position.set(-center.x, -box.min.y, -center.z);

      holder.scale.setScalar(MODEL.height / size.y);
      holder.position.set(0, MODEL.bottom, 0);

/* GOLD NOCTRA MARKING ON GLB */

const glbLabel = new THREE.Mesh(
  new THREE.PlaneGeometry(
    size.x * 0.49,
    size.y * 0.23
  ),
  labelMaterial
);

glbLabel.position.set(
  0,
  size.y * 0.51,
  size.z * 0.35
);

glbLabel.renderOrder = 5;
holder.add(glbLabel);


      bottle.children.slice().forEach(ch => {
        bottle.remove(ch);
        ch.traverse(o => {
          if (o.geometry) o.geometry.dispose();
        });
      });

      bottle.add(holder);
      // Replace the detached cap in the scan with a machined stopper.
      const stopper=new THREE.Group();
      const lacquer=new THREE.MeshStandardMaterial({color:0x151210,metalness:.8,roughness:.22});
      const brass=new THREE.MeshStandardMaterial({color:0xe6b574,metalness:.92,roughness:.2});
      for(const [radius,height,y,material] of [[.33,.50,1.66,lacquer],[.335,.028,1.425,brass],[.324,.016,1.914,brass],[.25,.056,1.39,brass]]){
        const part=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,height,64),material);
        part.position.y=y;
        stopper.add(part);
      }
      bottle.add(stopper);
      model.traverse(o => {
  if (!o.isMesh) return;

  console.log('NOCTRA MESH:', o.name, o.material?.name);
});
      console.info('NOCTRA: GLB loaded', found);
    };

    if (THREE.GLTFLoader) {
      new THREE.GLTFLoader().load(
        MODEL.url,
        g => {
          try {
            useModel(g);
          } catch (e) {
            console.warn('NOCTRA: GLB could not be used. Built-in bottle remains.', e);
          }
        },
        undefined,
        e => {
          console.warn('NOCTRA: GLB loading failed. Built-in bottle remains.', e);
        }
      );
    }

    /* LIGHTING */

    amber = new THREE.PointLight(F[0].c, 4, 12);
    amber.position.set(0, -0.5, -3);
    S.add(amber);

    const cool = new THREE.SpotLight(0xbcd0ff, 3, 20, 0.6, 0.8);
    cool.position.set(-4, 3, 4);
    S.add(cool);

    const rimA = new THREE.SpotLight(0xffffff, 6, 20, 0.5, 0.7);
    rimA.position.set(3.5, 2, -4);
    S.add(rimA);

    const rimB = new THREE.PointLight(0x9db0ff, 2.5, 12);
    rimB.position.set(-3.5, 0, -3);
    S.add(rimB);
    const strip=new THREE.PointLight(0xffe6c6,1.9,8);
    strip.position.set(-2,1.6,2.4);
    S.add(strip);

    S.add(new THREE.AmbientLight(0x404858, 0.35));

    /* PARTICLES */

    const N = mobile ? 90 : 320;
    const pos = new Float32Array(N * 3);

    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }

    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    pts = new THREE.Points(
      pg,
      new THREE.PointsMaterial({
        size: 0.025,
        color: 0xffd9a0,
        transparent: true,
        opacity: 0.55,
        depthWrite: false
      })
    );

    S.add(pts);

    /* FRAGRANCE COLOR */

    setColor = (hex, name) => {
      if (name) drawLabel(name);

      const c = new THREE.Color(hex);
      const glow=c.clone();
      const targets = [liqMat, ...modelLiquidMaterials];
      c.convertSRGBToLinear().multiplyScalar(.32);

      if (window.gsap && !rm) {
        targets.forEach(mat => {
          gsap.to(mat.color, {
            r: c.r, g: c.g, b: c.b,
            duration: 1.2,
            ease: 'power2.out'
          });

          if (mat.emissive) {
            gsap.to(mat.emissive, {
              r: c.r, g: c.g, b: c.b,
              duration: 1.2,
              ease: 'power2.out'
            });
          }
        });

        gsap.to(amber.color, {
          r: glow.r, g: glow.g, b: glow.b,
          duration: 1.4,
          ease: 'power2.out'
        });

        gsap.to(pool.material.color, {
          r: glow.r, g: glow.g, b: glow.b,
          duration: 1.4,
          ease: 'power2.out'
        });
      } else {
        targets.forEach(mat => {
          mat.color.copy(c);
          if (mat.emissive) mat.emissive.copy(c);
        });

        amber.color.copy(glow);
        pool.material.color.copy(glow);
      }
    };

    /* CAMERA */

    const size = () => {
      const w = innerWidth;
      const h = innerHeight;

      R.setSize(w, h, false);
      C.aspect = w / h;
      C.fov = w < 600 ? 37 : w < 900 ? 34 : 32;

      C.position.set(
        0,
        w < 600 ? 0.45 : 0.5,
        w < 600 ? 11.5 : w < 900 ? 9 : 7
      );

      C.lookAt(0, 0, 0);
      C.updateProjectionMatrix();
    };

    addEventListener('resize', size);
    size();

    /* ANIMATION */

    let tx = 0;
    let ty = 0;
    let mx = 0;
    let my = 0;

    const clk = new THREE.Clock();

    addEventListener('pointermove', e => {
      if (!fine) return;
      tx = e.clientX / innerWidth * 2 - 1;
      ty = e.clientY / innerHeight * 2 - 1;
    });

    (function loop() {
      const t = clk.getElapsedTime();

      mx += (tx - mx) * 0.045;
      my += (ty - my) * 0.045;

      const floatY = rm ? 0 : Math.sin(t * 0.75) * 0.055;
      const floatRot = rm ? 0 : Math.sin(t * 0.35) * 0.035;

      pivot.position.set(P.x, P.y + floatY, 0);
      pivot.scale.setScalar(P.s);

      const u = innerHeight / (
        2 * Math.tan(C.fov * Math.PI / 360) * C.position.z
      );

      halo.style.transform =
        `translate(-50%,-50%) translate(${P.x * u}px,${P.y * u}px) scale(${P.s})`;

      bottle.rotation.y =
        (rm ? 0 : Math.sin(t*.42)*.19) +
        (rm?0:mx * 0.17) +
        P.rot +
        P.kick +
        floatRot;

      bottle.rotation.x = (rm?0:my * 0.08) + P.tilt;

      pts.rotation.y = rm ? 0 : t * 0.018;
      pts.rotation.x = rm ? 0 : Math.sin(t * 0.15) * 0.035;

      strip.position.x=P.x-2+(rm?0:Math.sin(t*.6)*.8+mx*.5);
      R.render(S, C);
      requestAnimationFrame(loop);
    })();

  } else {
    cv.style.display = 'none';
    document.body.classList.add('still');
  }

  /* GSAP CINEMATIC SCROLL */

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    /*
      Координаты теперь спокойнее.
      Collection — центр.
      Detail — левая сторона.
      Вращение не зависит от общего scroll progress.
    */

   const poses = {
  hero:        { x: 1.35,  y: -.38,  s: 1.00, rot: 0.00, tilt: 0.00 },
  story:       { x: 1.05,  y: 0,     s: 0.82, rot: 0.35, tilt: 0.02 },
  collection:  { x: -1.35, y: 0,     s: 0.84, rot: 0.65, tilt: 0.00 },
  detail:      { x: 0,     y: -0.04, s: 0.88, rot: 0.00, tilt: 0.00 },
  ingredients: { x: 1.20,  y: 0,     s: 0.82, rot: 1.35, tilt: 0.02 },
  final:       { x: 0,     y: 0,     s: 1.04, rot: 0.12, tilt: 0.00 }
};

    const mobileFactor = mobile ? 0.12 : 1;
    const heroPose=()=>({x:innerWidth<=800?0:Math.min(2.5,innerWidth/innerHeight*.89),y:innerWidth<=800?-.05:-.38,s:innerWidth<=800?.86:1,rot:0,tilt:0});
    Object.assign(poses.hero,heroPose());
    addEventListener('resize',()=>{
      Object.assign(poses.hero,heroPose());
      if(activePose==='hero')gsap.set(P,poses.hero);
    });

    let activePose = 'hero';

    const setPose = id => {
      const p = poses[id];
      if (!p || activePose === id) return;

      activePose = id;

      const x = id==='hero'?p.x:p.x * mobileFactor;
      const s = mobile && id!=="hero" ? 0.86 + (p.s - 0.86) * 0.35 : p.s;

      gsap.to(P, {
        x,
        y: p.y,
        s,
        rot: p.rot,
        tilt: p.tilt,
        duration: rm ? 0 : 1.1,
        ease: 'power2.inOut',
        overwrite: "auto"
      });
    };

    const sections = $$('.sec[data-pose]');

    sections.forEach(sec => {
      const id = sec.id;
      if (!poses[id]) return;

      ScrollTrigger.create({
        trigger: sec,
        start: 'top 52%',
        end: 'bottom 48%',
        onEnter: () => setPose(id),
        onEnterBack: () => setPose(id)
      });
    });

    if (!rm) {
      /* HERO EXIT */

      gsap.to('.logo', {
        yPercent: -14,
        opacity: 0.12,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });

      /* PARALLAX */

      $$('[data-sp]').forEach(el => {
        const amount = Number(el.dataset.sp) || 0;

        gsap.fromTo(
          el,
          { yPercent: -amount },
          {
            yPercent: amount,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      });

      /* SECTION DIVIDERS */

      $$('.sec:not(.hero)').forEach(sec => {
        if (sec.querySelector('.rule')) return;

        const rule = document.createElement('i');
        rule.className = 'rule';
        sec.prepend(rule);

        gsap.from(rule, {
          scaleX: 0,
          transformOrigin: 'left',
          ease: 'none',
          scrollTrigger: {
            trigger: sec,
            start: 'top 90%',
            end: 'top 40%',
            scrub: true
          }
        });
      });

      /* COLLECTION ENTRANCE */

      $$('.row').forEach((row, i) => {
        gsap.from(row, {
          opacity: 0,
          x: mobile ? 25 : 60,
          duration: 0.9,
          delay: i * 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#list',
            start: 'top 82%',
            once: true
          }
        });
      });

      /* HERO LETTERS */

      gsap.from('.logo i', {
        yPercent: 110,
        duration: 1.5,
        ease: 'power4.out',
        stagger: 0.08,
        delay: 0.2
      });

      gsap.from('.edition p, .selector', {
        opacity: 0,
        y: 15,
        duration: 1.2,
        delay: 1.1,
        stagger: 0.2
      });

      /* REVEALS */

      $$('.rv').forEach(el => {
        gsap.from(el, {
          clipPath: 'inset(0 0 100% 0)',
          y: 40,
          duration: 1.3,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        });
      });

      /* INGREDIENT BARS */

      $$('.bar').forEach(b => {
        gsap.from(b, {
          scaleX: 0,
          transformOrigin: 'left',
          duration: 1.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: b,
            start: 'top 92%',
            once: true
          }
        });
      });
    }

    /* INITIAL POSE */

    gsap.set(P,poses.hero);
    activePose = "hero";

    ScrollTrigger.refresh();
  }
})();
