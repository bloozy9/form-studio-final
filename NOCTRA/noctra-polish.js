
(() => {
  'use strict';

  if (window.__NOCTRA_POLISH_V5__) return;
  window.__NOCTRA_POLISH_V5__ = true;

  const sections = [
    ['hero', 'INTRO'],
    ['story', 'STORY'],
    ['collection', 'COLLECTION'],
    ['detail', 'FRAGRANCE'],
    ['ingredients', 'INGREDIENTS'],
    ['final', 'DISCOVER']
  ];

  const style = document.createElement('style');

  style.textContent = `
    #noctra-progress {
      position: fixed;
      z-index: 9998;
      top: 0;
      left: 0;
      width: 100%;
      height: 2px;
      pointer-events: none;
      background: rgba(255,255,255,.06);
    }

    #noctra-progress span {
      display: block;
      width: 0%;
      height: 100%;
      background: linear-gradient(90deg, #806344, #e1c29b);
      box-shadow: 0 0 12px rgba(198,155,105,.5);
      transition: width .08s linear;
    }

    #noctra-side {
      position: fixed;
      z-index: 100;
      right: 27px;
      top: 50%;
      transform: translateY(-50%);
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    #noctra-side button {
      position: relative;
      width: 7px;
      height: 7px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: rgba(255,255,255,.25);
      cursor: pointer;
      transition: .35s ease;
    }

    #noctra-side button::before {
      content: attr(data-label);
      position: absolute;
      right: 18px;
      top: 50%;
      transform: translateY(-50%);
      color: #aaa39a;
      font: 9px Arial, sans-serif;
      letter-spacing: 2px;
      white-space: nowrap;
      opacity: 0;
      transition: opacity .3s ease;
    }

    #noctra-side button:hover::before {
      opacity: 1;
    }

    #noctra-side button.active {
      background: #d3ad80;
      box-shadow: 0 0 12px rgba(211,173,128,.5);
      transform: scale(1.35);
    }

    @media(max-width: 700px) {
      #noctra-side {
        right: 12px;
        gap: 12px;
      }

      #noctra-side button::before {
        display: none;
      }
    }

    @media(prefers-reduced-motion: reduce) {
      #noctra-progress span,
      #noctra-side button {
        transition: none;
      }
    }
  `;

  document.head.appendChild(style);

  const progress = document.createElement('div');
  progress.id = 'noctra-progress';
  progress.innerHTML = '<span></span>';
  document.body.appendChild(progress);

  const progressBar = progress.querySelector('span');

  const nav = document.createElement('nav');
  nav.id = 'noctra-side';
  nav.setAttribute('aria-label', 'Навигация по страницам');

  sections.forEach(([id, label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.target = id;
    button.dataset.label = label;
    button.setAttribute('aria-label', label);

    button.addEventListener('click', () => {
      const target = document.getElementById(id);

      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });

    nav.appendChild(button);
  });

  document.body.appendChild(nav);

  const navButtons = [...nav.querySelectorAll('button')];

  function updateProgress() {
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;

    const value = scrollable > 0
      ? (window.scrollY / scrollable) * 100
      : 0;

    progressBar.style.width = `${Math.min(100, value)}%`;
  }

  window.addEventListener('scroll', updateProgress, {
    passive: true
  });

  window.addEventListener('resize', updateProgress);
  updateProgress();

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const index = sections.findIndex(
        ([id]) => id === entry.target.id
      );

      navButtons.forEach((button, i) => {
        button.classList.toggle('active', i === index);
      });
    });
  }, {
    root: null,
    threshold: 0,
    rootMargin: '-40% 0px -40% 0px'
  });

  sections.forEach(([id]) => {
    const element = document.getElementById(id);
    if (element) observer.observe(element);
  });

  console.info('NOCTRA POLISH V5 initialized');
})();
