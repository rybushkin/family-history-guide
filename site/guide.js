'use strict';
const steps = [...document.querySelectorAll('.steps details')];
const toggle = document.querySelector('.toggle');
const allOpen = () => steps.every(item => item.open);
function update() {
  toggle.textContent = allOpen() ? 'Свернуть все шаги' : 'Раскрыть все шаги';
}
toggle.hidden = false;
toggle.addEventListener('click', () => {
  const open = !allOpen();
  steps.forEach(item => { item.open = open; });
  update();
});
steps.forEach(item => item.addEventListener('toggle', update));
update();

const buttons = [...document.querySelectorAll('[data-answer]')];
const answers = {
  first: 'Сравните отчества отцов. В № 11 записан Иван Петрович Карасёв, а при венчании — Иван Савельевич Карасёв.',
  second: '№ 12 подходит лучше. В обеих записях отец — Иван Савельевич Карасёв. В № 12 матерью Марии названа Анна. Осталось проверить, что именно эта Мария вышла замуж за Фёдора.'
};
buttons.forEach(item => item.addEventListener('click', () => {
  buttons.forEach(other => other.setAttribute('aria-pressed', String(item === other)));
  document.querySelector('.answer').textContent = answers[item.dataset.answer];
}));

document.getElementById('copy').addEventListener('click', async () => {
  const text = document.getElementById('prompt');
  const feedback = document.getElementById('feedback');
  try {
    await navigator.clipboard.writeText(text.textContent.trim());
    feedback.textContent = 'Скопировано';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(text);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    feedback.textContent = 'Текст выделен. Выберите «Копировать».';
  }
});

let folded = [];
window.addEventListener('beforeprint', () => {
  folded = [...document.querySelectorAll('details:not([open])')];
  folded.forEach(item => { item.open = true; });
});
window.addEventListener('afterprint', () => {
  folded.forEach(item => { item.open = false; });
  folded = [];
});

// The direct MP4 links also work without JavaScript and in the offline guide.
const film = document.getElementById('film');
if (typeof film.showModal === 'function') {
  const video = film.querySelector('video');
  for (const link of document.querySelectorAll('.film-link')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (!video.hasAttribute('src')) video.src = link.href;
      film.showModal();
      video.play().catch(() => { /* Native controls remain available. */ });
    });
  }
  film.addEventListener('click', event => {
    if (event.target === film) film.close();
  });
  film.addEventListener('close', () => video.pause());
}

const picker=document.querySelector('.style-choices');
const preview=document.querySelector('#museum .preview img');
const scenes={
  paper: [preview.getAttribute('src'), preview.alt],
  yarn: ['assets/museum-yarn.webp','Вязаный зал со снегирями, ёлкой и двумя клубками у плетёных арок'],
  gallery: ['assets/museum-gallery.webp','Зал с дубовым паркетом, латунными светильниками и ёлкой в огнях']
};
const entries=document.querySelectorAll('a[href="museum/index.html"]');
picker.hidden=false;
picker.addEventListener('click',event=>{
  const choice=event.target.closest('button');
  if(!choice)return;
  const style=choice.dataset.style;
  for(const button of picker.children)button.setAttribute('aria-pressed',String(button===choice));
  [preview.src,preview.alt]=scenes[style];
  for(const entry of entries)entry.href='museum/index.html'+(style==='paper'?'':'?style='+style);
});
