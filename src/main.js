import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios'; // Встановлена бібліотека Axios (Розділ 6)
import { createElement, appendChildren, clearElement, $ } from './utils/dom';

let surveysData = [
  {
    id: 1, title: 'Мови програмування 2026', category: 'IT',
    description: 'Оберіть технологію, яку плануєте вивчати.',
    options: [{ id: 1, text: 'JavaScript', votes: 52 }, { id: 2, text: 'Python', votes: 38 }]
  },
  {
    id: 2, title: 'Якість сервісу', category: 'Сервіс',
    description: 'Оцініть роботу нашої служби підтримки.',
    options: [{ id: 1, text: 'Відмінно', votes: 140 }, { id: 2, text: 'Погано', votes: 15 }]
  },
  {
    id: 3, title: 'Формат навчання', category: 'Освіта',
    description: 'Який метод навчання є найбільш ефективним?',
    options: [{ id: 1, text: 'Онлайн', votes: 95 }, { id: 2, text: 'Офлайн', votes: 45 }]
  }
];

function updateGlobalStats() {
  const total = surveysData.reduce((acc, s) => acc + s.options.reduce((sum, o) => sum + o.votes, 0), 0);
  $('#total-stats').textContent = total;
}

/**
 * Рендеринг з використанням адаптивної сітки Bootstrap
 */
function render(data) {
  const container = $('#main-content');
  if (!container) return;
  clearElement(container);

  data.forEach(survey => {
    // Класи col-12, col-md-6, col-lg-4 забезпечують адаптивність (Розділ 6)
    const col = createElement('div', ['col-12', 'col-md-6', 'col-lg-4']);
    // Компонент Card (Розділ 6)
    const card = createElement('div', ['card', 'h-100', 'shadow-sm', 'p-2', 'bg-white']);
    const body = createElement('div', ['card-body']);
    
    body.innerHTML = `
      <div class="mb-2"><span class="badge bg-primary-subtle text-primary">${survey.category}</span></div>
      <h5 class="card-title fw-bold text-dark">${survey.title}</h5>
      <p class="card-text text-muted small mb-4">${survey.description}</p>
    `;

    const optList = createElement('div', ['d-grid', 'gap-2']);
    survey.options.forEach(opt => {
      // Компонент Button (Розділ 6)
      const btn = createElement('button', ['btn', 'btn-outline-primary', 'btn-sm', 'd-flex', 'justify-content-between']);
      btn.innerHTML = `<span>${opt.text}</span> <span class="badge bg-primary rounded-pill">${opt.votes}</span>`;
      btn.onclick = () => { opt.votes++; updateGlobalStats(); render(data); };
      appendChildren(optList, btn);
    });
    
    appendChildren(body, optList);
    appendChildren(card, body);
    appendChildren(col, card);
    appendChildren(container, col);
  });
}

/**
 * Асинхронний запит до API за допомогою Axios (Розділ 6)
 */
async function loadDataFromApi() {
  try {
    const response = await axios.get('https://677f805a0476123f76a6cf3a.mockapi.io/surveys/surveys');
    if (response.data && response.data.length > 0) {
      surveysData = response.data;
      render(surveysData);
      updateGlobalStats();
    }
  } catch (error) {
    console.warn('Локальний режим: сервер не відповів');
    render(surveysData);
  }
}

// Ініціалізація
const bootstrapModal = new bootstrap.Modal($('#surveyModal'));
$('#create-survey-btn').onclick = () => bootstrapModal.show();

$('#save-survey-btn').onclick = () => {
  const title = $('#new-title').value;
  const opts = $('#new-options').value;
  if (!title.trim() || !opts.trim()) return alert("Заповніть назву та варіанти!");

  const options = opts.split(',').map((t, i) => ({ id: i + 1, text: t.trim(), votes: 0 })).filter(o => o.text);
  surveysData.push({ id: Date.now(), title, description: $('#new-desc').value, category: $('#new-category').value, options });
  
  updateGlobalStats(); render(surveysData);
  bootstrapModal.hide();
  $('#new-title').value = ''; $('#new-options').value = ''; $('#new-desc').value = '';
};

$('#search-input').oninput = (e) => {
  const q = e.target.value.toLowerCase();
  render(surveysData.filter(s => s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)));
};

// Запуск завантаження
loadDataFromApi();
updateGlobalStats();