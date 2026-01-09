import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios'; //
import { createElement, appendChildren, clearElement, $ } from './utils/dom';

const API_URL = 'https://677f805a0476123f76a6cf3a.mockapi.io/surveys/surveys';

let surveysData = [];

/**
 * 4. РОЗРАХУНОК СТАТИСТИКИ
 */
function updateGlobalStats() {
  const total = surveysData.reduce((acc, s) => acc + s.options.reduce((sum, o) => sum + o.votes, 0), 0);
  $('#total-stats').textContent = total;
}

/**
 * РЕНДЕРИНГ ТА ОБРОБКА СТАНУ "НЕМАЄ РЕЗУЛЬТАТІВ"
 */
function render(data) {
  const container = $('#main-content');
  if (!container) return;
  clearElement(container);

  // Стан: "Немає результатів"
  if (data.length === 0) {
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <h3 class="text-muted">Записи відсутні або нічого не знайдено</h3>
      </div>
    `;
    return;
  }

  data.forEach(survey => {
    const col = createElement('div', ['col-12', 'col-md-6', 'col-lg-4']);
    const card = createElement('div', ['card', 'h-100', 'shadow-sm', 'p-2', 'bg-white']);
    const body = createElement('div', ['card-body']);
    
    body.innerHTML = `
      <div class="mb-2"><span class="badge bg-primary-subtle text-primary">${survey.category}</span></div>
      <h5 class="card-title fw-bold">${survey.title}</h5>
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
 * 7. HTTP-ЗАПИТ ТИПУ GET ТА ОБРОБКА СТАНІВ
 */
async function loadData() {
  const loader = $('#loader');
  const container = $('#main-content');
  
  // 1. Стан: "Завантаження"
  loader.style.display = 'block';
  clearElement(container);

  try {
    const response = await axios.get(API_URL); // GET запит
    surveysData = response.data;
    render(surveysData);
    updateGlobalStats();
  } catch (error) {
    // 2. Стан: "Помилка запиту"
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="alert alert-danger shadow-sm">Помилка з'єднання: Сервер недоступний (${error.message})</div>
      </div>
    `;
  } finally {
    loader.style.display = 'none'; // Приховуємо спінер
  }
}

/**
 * 7. HTTP-ЗАПИТ ТИПУ POST (ДОДАВАННЯ НА СЕРВЕР)
 */
async function addNewSurvey(newObj) {
  try {
    const response = await axios.post(API_URL, newObj); // POST запит
    if (response.status === 201) {
      surveysData.push(response.data);
      render(surveysData);
      updateGlobalStats();
    }
  } catch (error) {
    alert("Не вдалося зберегти опитування на сервері!");
  }
}

// Ініціалізація та події
const modal = new bootstrap.Modal($('#surveyModal'));
$('#create-survey-btn').onclick = () => modal.show();

$('#save-survey-btn').onclick = async () => {
  const title = $('#new-title').value;
  const opts = $('#new-options').value;
  if (!title.trim() || !opts.trim()) return alert("Заповніть поля!");

  const options = opts.split(',').map((t, i) => ({ id: i + 1, text: t.trim(), votes: 0 })).filter(o => o.text);
  
  const newObj = {
    title: title.trim(),
    description: $('#new-desc').value,
    category: $('#new-category').value,
    options: options
  };

  await addNewSurvey(newObj); // Виклик POST запиту
  modal.hide();
  $('#new-title').value = ''; $('#new-options').value = ''; $('#new-desc').value = '';
};

$('#search-input').oninput = (e) => {
  const q = e.target.value.toLowerCase();
  render(surveysData.filter(s => s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)));
};

// Запуск
loadData();