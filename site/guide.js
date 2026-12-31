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
