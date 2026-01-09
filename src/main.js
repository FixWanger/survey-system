import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios';
import { createElement, appendChildren, clearElement, $ } from './utils/dom';

const API_URL = 'https://677f805a0476123f76a6cf3a.mockapi.io/surveys/surveys';

// Базові дані (fallback)
let surveysData = [
  { id: 1, title: 'Мови програмування 2026', category: 'IT', description: 'Оберіть технологію...', options: [{id: 1, text: 'JavaScript', votes: 52}, {id: 2, text: 'Python', votes: 38}] },
  { id: 2, title: 'Якість сервісу', category: 'Сервіс', description: 'Оцініть підтримку...', options: [{id: 1, text: 'Відмінно', votes: 140}, {id: 2, text: 'Погано', votes: 15}] },
  { id: 3, title: 'Формат навчання', category: 'Освіта', description: 'Офлайн чи онлайн?', options: [{id: 1, text: 'Онлайн', votes: 95}, {id: 2, text: 'Офлайн', votes: 45}] }
];

function updateGlobalStats() {
  const total = surveysData.reduce((acc, s) => acc + s.options.reduce((sum, o) => sum + o.votes, 0), 0);
  $('#total-stats').textContent = total;
}

function render(data) {
  const container = $('#main-content');
  if (!container) return;
  clearElement(container);

  if (data.length === 0) {
    container.innerHTML = '<div class="col-12 text-center py-5"><h3 class="text-muted">Результати відсутні</h3></div>';
    return;
  }

  data.forEach(survey => {
    const col = createElement('div', ['col-12', 'col-md-6', 'col-lg-4']);
    const card = createElement('div', ['card', 'h-100', 'shadow-sm', 'p-2', 'bg-white']);
    const body = createElement('div', ['card-body']);
    body.innerHTML = `
      <div class="mb-2"><span class="badge bg-primary-subtle text-primary">${survey.category}</span></div>
      <h5 class="card-title fw-bold text-dark">${survey.title}</h5>
      <p class="card-text text-muted small mb-4">${survey.description}</p>
    `;
    const optList = createElement('div', ['d-grid', 'gap-2']);
    survey.options.forEach(opt => {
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
 * 8. ОБРОБКА ПОМИЛОК МЕРЕЖІ (try/catch)
 */
async function loadData() {
  const loader = $('#loader');
  loader.style.display = 'block';
  try {
    const response = await axios.get(API_URL); // GET запит
    if (response.data.length > 0) surveysData = response.data;
    render(surveysData);
    updateGlobalStats();
  } catch (error) {
    // Обробка мережевої помилки (наприклад, 404 як на вашому скріншоті)
    console.warn(`[Network Error] Сервер не відповідає: ${error.message}`);
    render(surveysData); //fallback
  } finally {
    loader.style.display = 'none';
  }
}

/**
 * 8. ВАЛІДАЦІЯ ТА ОБРОБКА ПОМИЛОК ВВОДУ
 */
$('#save-survey-btn').onclick = async () => {
  const title = $('#new-title').value;
  const opts = $('#new-options').value;

  // Валідація: перевірка на пусті рядки
  if (!title.trim() || !opts.trim()) {
    alert("Помилка: назва та варіанти не можуть бути порожніми!");
    return;
  }

  const options = opts.split(',').map((t, i) => ({ id: i + 1, text: t.trim(), votes: 0 })).filter(o => o.text);
  
  try {
    const response = await axios.post(API_URL, {
      title: title.trim(),
      description: $('#new-desc').value,
      category: $('#new-category').value,
      options: options
    });
    if (response.status === 201) {
      surveysData.push(response.data);
      render(surveysData);
      updateGlobalStats();
    }
  } catch (err) {
    console.error("Не вдалося зберегти на сервері");
    // Локальний режим
    surveysData.push({ id: Date.now(), title, description: $('#new-desc').value, category: $('#new-category').value, options });
    render(surveysData);
    updateGlobalStats();
  }
  bootstrap.Modal.getInstance($('#surveyModal')).hide();
  $('#new-title').value = ''; $('#new-options').value = ''; $('#new-desc').value = '';
};

const modal = new bootstrap.Modal($('#surveyModal'));
$('#create-survey-btn').onclick = () => modal.show();

$('#search-input').oninput = (e) => {
  const q = e.target.value.toLowerCase();
  render(surveysData.filter(s => s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)));
};

// Запуск
loadData();