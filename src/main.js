import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { createElement, appendChildren, clearElement, $ } from './utils/dom';

// Всі ваші опитування повернуто (Розділ 4)
let surveysData = [
  {
    id: 1, title: 'Мови програмування 2026', category: 'IT',
    description: 'Оберіть технологію, яку плануєте вивчати найближчим часом.',
    options: [{ id: 1, text: 'JavaScript', votes: 52 }, { id: 2, text: 'Python', votes: 38 }]
  },
  {
    id: 2, title: 'Якість сервісу', category: 'Сервіс',
    description: 'Оцініть рівень роботи нашої служби підтримки клієнтів.',
    options: [{ id: 1, text: 'Відмінно', votes: 140 }, { id: 2, text: 'Погано', votes: 15 }]
  },
  {
    id: 3, title: 'Формат навчання', category: 'Освіта',
    description: 'Який метод навчання є найбільш ефективним для вас сьогодні?',
    options: [{ id: 1, text: 'Онлайн', votes: 95 }, { id: 2, text: 'Офлайн', votes: 45 }]
  }
];

function updateGlobalStats() {
  const total = surveysData.reduce((acc, s) => acc + s.options.reduce((sum, o) => sum + o.votes, 0), 0);
  $('#total-stats').textContent = total;
}

function render(data) {
  const container = $('#main-content');
  clearElement(container);

  if (data.length === 0) {
    container.innerHTML = '<div class="col-12 text-center text-muted h4 mt-5">Нічого не знайдено за вашим запитом</div>';
    return;
  }

  data.forEach(survey => {
    const col = createElement('div', ['col-12', 'col-md-6', 'col-lg-4']);
    const card = createElement('div', ['card', 'h-100', 'shadow-sm', 'rounded-4', 'p-2']);
    const body = createElement('div', ['card-body']);
    
    body.innerHTML = `
      <div class="mb-3"><span class="badge bg-primary-subtle text-primary px-3 py-2">${survey.category}</span></div>
      <h5 class="card-title fw-bold mb-3">${survey.title}</h5>
      <p class="card-text text-muted small mb-4">${survey.description}</p>
    `;

    const optList = createElement('div', ['d-grid', 'gap-2']);
    survey.options.forEach(opt => {
      const btn = createElement('button', ['btn', 'btn-outline-primary', 'py-2', 'd-flex', 'justify-content-between', 'align-items-center']);
      btn.innerHTML = `<span>${opt.text}</span> <span class="badge bg-primary rounded-pill">${opt.votes}</span>`;
      
      btn.onclick = () => {
        opt.votes++;
        updateGlobalStats();
        render(data);
      };
      appendChildren(optList, btn);
    });
    
    appendChildren(body, optList);
    appendChildren(card, body);
    appendChildren(col, card);
    appendChildren(container, col);
  });
}

// Логіка додавання варіантів через кому (Розділ 5)
function createNewSurvey(title, desc, category, optStr) {
  if (!title.trim() || !optStr.trim()) {
    alert("Потрібно вказати назву та хоча б один варіант відповіді!");
    return;
  }

  // Розбиваємо рядок на масив через кому
  const options = optStr.split(',').map((t, i) => ({
    id: i + 1,
    text: t.trim(),
    votes: 0
  })).filter(o => o.text.length > 0);

  surveysData.push({
    id: Date.now(),
    title: title.trim(),
    description: desc.trim(),
    category: category,
    options: options
  });

  updateGlobalStats();
  render(surveysData);
}

// Події модального вікна
const modal = new bootstrap.Modal($('#surveyModal'));
$('#create-survey-btn').onclick = () => modal.show();

$('#save-survey-btn').onclick = () => {
  const title = $('#new-title').value;
  const desc = $('#new-desc').value;
  const cat = $('#new-category').value;
  const opts = $('#new-options').value;

  createNewSurvey(title, desc, cat, opts);

  // Очистка
  $('#new-title').value = ''; $('#new-desc').value = ''; $('#new-options').value = '';
  modal.hide();
};

// Пошук
$('#search-input').oninput = (e) => {
  const q = e.target.value.toLowerCase();
  render(surveysData.filter(s => s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)));
};

updateGlobalStats();
render(surveysData);