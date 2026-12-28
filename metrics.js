(() => {
  if (window.self !== window.top) return;
  const id = 116006901;
  const key = 'form.metrics.v1';
  const get = () => { try { return localStorage.getItem(key); } catch { return null; } };
  let choice = get(), loaded = false;
  function enable() {
    if (loaded) return;
    loaded = true;
    const ym = window.ym = window.ym || function(){ (ym.a = ym.a || []).push(arguments); };
    ym.l = Date.now();
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id;
    document.head.append(tag);
    ym(id, 'init', {url:location.origin + location.pathname, referrer:document.referrer.split(/[?#]/)[0],
      accurateTrackBounce:true, webvisor:false, clickmap:false, trackLinks:false});
    document.addEventListener('click', event => {
      const el = event.target instanceof Element ? event.target : event.target.parentElement;
      if (!el) return;
      const goal = name => ym(id,'reachGoal',name);
      if (el.closest('a[href^="https://t.me/bloozy9"]')) goal('telegram_open');
      if (el.closest('[data-open-case], #works .cover, #caseVisit')) goal('case_open');
      if (el.closest('a[href$="websites.html"], a[href$="digital-systems.html"]')) goal('portfolio_open');
      if (el.closest('#packages a')) goal('package_interest');
      if (el.closest('#maintenance a')) goal('maintenance_interest');
      if (el.closest('#partners a')) goal('partner_interest');
      if (el.closest('a[href="#request"]')) goal('request_interest');
      if (el.closest('a[href="#calculator"]')) goal('calculator_open');
    }, true);
    let calculatorUsed = false;
    document.addEventListener('change', event => {
      if (!calculatorUsed && event.target instanceof Element && event.target.closest('#calculator')) {
        calculatorUsed = true;
        ym(id,'reachGoal','calculator_use');
      }
    });
    const allowed = ['direct_vk','direct_max','direct_whatsapp','partner','inbound','content'];
    const source = new URLSearchParams(location.search).get('utm_source');
    if (allowed.includes(source)) ym(id,'reachGoal','source_'+source);
  }
  const panel = document.createElement('aside');
  panel.setAttribute('aria-label','Яндекс Метрика');
  panel.className = 'metricPanel';
  panel.innerHTML = '<p>Разрешить Яндекс Метрике использовать cookie для статистики посещений и переходов в Telegram? <a href="https://yandex.ru/legal/confidential/" target="_blank" rel="noopener">Подробнее</a></p><button type="button">Разрешить</button><button type="button">Отказаться</button>';
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'metricSettings';
  settings.textContent = 'Настройки аналитики';
  document.body.append(settings,panel);
  const [yes,no] = panel.querySelectorAll('button');
  let editing = false;
  const phone = matchMedia('(max-width:740px), (min-width:741px) and (max-width:950px) and (max-height:500px)');
  function placePanel() {
    const home = document.getElementById('home');
    const target = phone.matches && home && !editing ? home : document.body;
    if (panel.parentNode !== target) target.append(panel);
  }
  phone.addEventListener('change',placePanel);
  placePanel();
  settings.onclick = () => { editing = true; placePanel(); panel.hidden = false; yes.focus({preventScroll:true}); };
  function decide(value) {
    try { localStorage.setItem(key,value); } catch {}
    panel.hidden = true;
    if (editing) settings.focus({preventScroll:true});
    if (value === 'yes') enable();
    else if (loaded) location.reload();
  }
  yes.onclick = () => decide('yes');
  no.onclick = () => decide('no');
  panel.hidden = choice === 'yes' || choice === 'no';
  if (choice === 'yes') enable();
})();
