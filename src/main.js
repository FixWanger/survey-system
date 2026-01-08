import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { createElement, appendChildren, clearElement, $ } from './utils/dom';

const surveys = [
  { id: 1, title: 'Опитування №1', desc: 'Ваше ставлення до ШІ', votes: 10 },
  { id: 2, title: 'Опитування №2', desc: 'Улюблена мова програмування', votes: 24 }
];

function render() {
  const container = $('#main-content');
  if (!container) return;
  clearElement(container);
  surveys.forEach(s => {
    const card = createElement('div', ['card', 'mb-3', 'shadow-sm']);
    const body = createElement('div', ['card-body']);
    body.innerHTML = `<h5>${s.title}</h5><p>${s.desc}</p><button class="btn btn-primary vote-btn">Голосувати (${s.votes})</button>`;

    body.querySelector('.vote-btn').addEventListener('click', () => {
      alert(`Ви проголосували за: ${s.title}`);
    });
    appendChildren(card, body);
    appendChildren(container, card);
  });
}
render();