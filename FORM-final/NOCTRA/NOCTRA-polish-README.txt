NOCTRA — дополнительная анимационная полировка

1) Положи noctra-polish.js в ту же папку, где лежат index.html, style.css и script.js.
2) Открой index.html в VS Code.
3) Найди в самом низу строку:
   <script src="script.js"></script>
4) Сразу ПОСЛЕ неё добавь:
   <script src="noctra-polish.js"></script>
5) Сохрани index.html и открой сайт через Live Server.

Важно:
- Существующие index.html, style.css и script.js не заменяй.
- Новый файл добавляет самостоятельный слой анимаций и небольшие визуальные детали.
- Он не изменяет GLB-модель, материалы, setColor, pivot или существующую логику движения.
- При prefers-reduced-motion дополнительные анимации отключаются.
- Чтобы убрать дополнение, удали подключающую строку из index.html и файл noctra-polish.js.
