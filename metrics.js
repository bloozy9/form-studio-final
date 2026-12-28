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
      if (event.target.closest('a[href^="https://t.me/bloozy9"]')) ym(id,'reachGoal','telegram_open');
    }, true);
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
