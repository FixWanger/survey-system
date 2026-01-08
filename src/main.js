import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { createElement, appendChildren, clearElement, $ } from './utils/dom';

// дані опитувань
let surveysData = [
  {
    id: 1, title: 'Мови програмування 2026', category: 'IT',
    description: 'Оберіть технологію, яку плануєте вивчати найближчим часом.',
    options: [{ id: 1, text: 'JS', votes: 52 }, { id: 2, text: 'Python', votes: 38 }]
  },
  {
    id: 2, title: 'Якість обслуговування', category: 'Сервіс',
    description: 'Оцініть рівень роботи нашої служби підтримки клієнтів.',
    options: [{ id: 1, text: 'Добре', votes: 140 }, { id: 2, text: 'Погано', votes: 15 }]
  },
  {
    id: 3, title: 'Формат навчання', category: 'Освіта',
    description: 'Який метод навчання є найбільш ефективним для вас сьогодні?',
    options: [{ id: 1, text: 'Онлайн', votes: 95 }, { id: 2, text: 'Офлайн', votes: 45 }]
  }
];

function updateGlobalStats() {
  const total = surveysData.reduce((acc, s) => acc + s.options.reduce((sum, o) => sum + o.votes, 0), 0);
  $('#total-stats').textContent = `Всього в системі: ${total}`;
}

function render(data) {
  const container = $('#main-content');
  clearElement(container);

  if (data.length === 0) {
    container.innerHTML = '<div class="col-12 text-center text-muted h4 mt-5">Нічого не знайдено</div>';
    return;
  }

  data.forEach(survey => {
    const col = createElement('div', ['col-12', 'col-md-6', 'col-lg-4']);
    const card = createElement('div', ['card', 'h-100', 'shadow-sm', 'border-0', 'p-3']);
    const body = createElement('div', ['card-body']);
    
    body.innerHTML = `
      <div class="mb-2"><span class="badge bg-primary-subtle text-primary">${survey.category}</span></div>
      <h5 class="card-title fw-bold">${survey.title}</h5>
      <p class="card-text text-muted small">${survey.description}</p>
    `;

    const optList = createElement('div', ['d-grid', 'gap-2', 'mt-3']);
    survey.options.forEach(opt => {
      const btn = createElement('button', ['btn', 'btn-outline-primary', 'btn-sm', 'd-flex', 'justify-content-between']);
      btn.innerHTML = `<span>${opt.text}</span> <span class="badge bg-primary">${opt.votes}</span>`;
      btn.onclick = () => { opt.votes++; updateGlobalStats(); render(data); };
      appendChildren(optList, btn);
    });
    
    appendChildren(body, optList);
    appendChildren(card, body);
    appendChildren(col, card);
    appendChildren(container, col);
  });
}
 // пошук
$('#search-input').addEventListener('input', (e) => {
  const q = e.target.value.toLowerCase();
  render(surveysData.filter(s => s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)));
});

// Запуск
updateGlobalStats();
render(surveysData);