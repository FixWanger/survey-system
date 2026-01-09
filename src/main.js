import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios'; //
import { createElement, appendChildren, clearElement, $ } from './utils/dom';

const API_URL = 'https://677f805a0476123f76a6cf3a.mockapi.io/surveys/surveys';
const CACHE_KEY = 'survey_system_v19_cache'; 

/**
 * 4. БАЗОВІ ДАНІ ТА СТРУКТУРА
 */
let surveysData = [
  {
    id: 1, 
    title: 'Мови програмування 2026', 
    category: 'IT',
    createdAt: '08.01.2026, 12:00',
    description: 'Оберіть головну технологію, яку плануєте вивчати для професійного розвитку в сучасній ІТ-індустрії.',
    options: [{ id: 1, text: 'JavaScript', votes: 52 }, { id: 2, text: 'Python', votes: 38 }, { id: 3, text: 'TypeScript', votes: 21 }]
  },
  {
    id: 2, 
    title: 'Якість сервісу підтримки', 
    category: 'Сервіс',
    createdAt: '08.01.2026, 15:30',
    description: 'Будь ласка, оцініть рівень роботи нашої цілодобової служби підтримки клієнтів за останній звітний період.',
    options: [{ id: 1, text: 'Відмінно', votes: 140 }, { id: 2, text: 'Задовільно', votes: 60 }, { id: 3, text: 'Погано', votes: 15 }]
  },
  {
    id: 3, 
    title: 'Ефективний формат навчання', 
    category: 'Освіта',
    createdAt: '09.01.2026, 09:15',
    description: 'Який саме метод засвоєння нового матеріалу є найбільш продуктивним для вас в умовах інтенсивного графіку?',
    options: [{ id: 1, text: 'Онлайн', votes: 95 }, { id: 2, text: 'Офлайн', votes: 45 }, { id: 3, text: 'Змішаний', votes: 30 }]
  },
  {
    id: 4, 
    title: 'Вибір операційної системи', 
    category: 'IT',
    createdAt: '10.01.2026, 10:00',
    description: 'Яка ОС є вашим основним робочим інструментом для розробки та повсякденних задач у цьому році?',
    options: [{ id: 1, text: 'Windows', votes: 210 }, { id: 2, text: 'macOS', votes: 120 }, { id: 3, text: 'Linux', votes: 85 }]
  },
  {
    id: 5, 
    title: 'Зручність мобільних застосунків', 
    category: 'Сервіс',
    createdAt: '10.01.2026, 14:20',
    description: 'Нам важливо знати вашу думку: оцініть інтерфейс та швидкість роботи нашого оновленого мобільного клієнта.',
    options: [{ id: 1, text: 'Дуже зручно', votes: 300 }, { id: 2, text: 'Нормально', votes: 50 }, { id: 3, text: 'Потребує виправлень', votes: 10 }]
  }
];

// 9. ПАГІНАЦІЯ
const limit = 3; 
let currentPage = 1;

/**
 * 10. КЕШУВАННЯ (LOCALSTORAGE)
 */
function saveToCache() {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(surveysData));
  } catch (error) {
    console.error("Помилка кешування:", error.message);
  }
}

function loadFromCache() {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) surveysData = JSON.parse(cached);
  } catch (error) {
    localStorage.removeItem(CACHE_KEY);
  }
}

/**
 * 4 & 11. СТАТИСТИКА ТА НАЛАГОДЖЕННЯ
 */
function updateGlobalStats() {
  const total = surveysData.reduce((acc, survey) => {
    return acc + survey.options.reduce((sum, opt) => sum + Number(opt.votes), 0);
  }, 0);
  const el = $('#total-stats');
  if (el) el.textContent = total;
}

/**
 * 2, 4, 6, 7, 9. РЕНДЕРИНГ ІНТЕРФЕЙСУ
 */
function render(data) {
  const container = $('#main-content');
  if (!container) return;
  clearElement(container);

  const totalPages = Math.ceil(data.length / limit);
  if (currentPage > totalPages && totalPages > 0) currentPage = totalPages;

  const startIndex = (currentPage - 1) * limit;
  const paginatedItems = data.slice(startIndex, startIndex + limit);

  paginatedItems.forEach(survey => {
    const col = createElement('div', ['col-12', 'col-md-6', 'col-lg-4']);
    const card = createElement('div', ['card', 'h-100', 'shadow-sm', 'p-2', 'bg-white', 'border-0']);
    const body = createElement('div', ['card-body', 'p-4']);
    
    body.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <span class="badge bg-primary-subtle text-primary px-3 py-2 border border-primary-subtle">${survey.category}</span>
        <small class="text-muted" style="font-size: 0.75rem;">${survey.createdAt || '09.01.2026'}</small>
      </div>
      <h5 class="card-title fw-bold mb-3 text-dark">${survey.title}</h5>
      <p class="card-text text-muted small mb-4">${survey.description}</p>
    `;

    const optCont = createElement('div', ['d-grid', 'gap-2']);
    survey.options.forEach(opt => {
      const btn = createElement('button', ['btn', 'btn-outline-primary', 'py-2', 'd-flex', 'justify-content-between']);
      btn.innerHTML = `<span>${opt.text}</span> <span class="badge bg-primary rounded-pill">${opt.votes}</span>`;
      btn.onclick = () => { opt.votes++; saveToCache(); updateGlobalStats(); render(data); };
      appendChildren(optCont, btn);
    });
    
    appendChildren(body, optCont); appendChildren(card, body);
    appendChildren(col, card); appendChildren(container, col);
  });

  const pInfo = $('#page-info');
  if (pInfo) pInfo.textContent = `Сторінка ${currentPage} з ${totalPages || 1}`;
  $('#prev-btn').disabled = (currentPage === 1);
  $('#next-btn').disabled = (currentPage === totalPages || totalPages === 0);
}

/**
 * 7, 8, 11 & 12. МЕРЕЖЕВА ВЗАЄМОДІЯ ТА PRODUCTION
 */
async function loadData() {
  const loader = $('#loader');
  if (loader) loader.style.display = 'block';

  try {
    const res = await axios.get(API_URL);
    if (res.data && res.data.length > 0) {
      surveysData = res.data;
      saveToCache();
    }
  } catch (err) {
    console.warn("[Network Error] 404/500: Використано LocalStorage.");
    loadFromCache();
  } finally {
    if (loader) loader.style.display = 'none';
    render(surveysData); updateGlobalStats();
  }
}

async function addNewSurvey(newObj) {
  try {
    const res = await axios.post(API_URL, newObj);
    if (res.status === 201) surveysData.unshift(res.data);
  } catch (e) {
    surveysData.unshift({ id: Date.now(), ...newObj, createdAt: new Date().toLocaleString('uk-UA') });
  } finally {
    saveToCache(); currentPage = 1; updateGlobalStats(); render(surveysData);
  }
}

// Події пагінації
$('#prev-btn').onclick = () => { if (currentPage > 1) { currentPage--; render(surveysData); } };
$('#next-btn').onclick = () => { 
  if (currentPage < Math.ceil(surveysData.length / limit)) { currentPage++; render(surveysData); } 
};

// Форма
const modal = new bootstrap.Modal($('#surveyModal'));
$('#create-survey-btn').onclick = () => modal.show();

$('#save-survey-btn').onclick = async () => {
  const title = $('#new-title').value;
  const opts = $('#new-options').value;

  if (!title.trim() || !opts.trim()) return alert("Заповніть назву та варіанти!");

  const options = opts.split(',').map((t, i) => ({ id: i + 1, text: t.trim(), votes: 0 })).filter(o => o.text);
  const newSurvey = { title, description: $('#new-desc').value, category: $('#new-category').value, options };

  await addNewSurvey(newSurvey);
  modal.hide(); $('#new-title').value = ''; $('#new-options').value = '';
};

$('#search-input').oninput = (e) => {
  const q = e.target.value.toLowerCase();
  currentPage = 1;
  render(surveysData.filter(s => s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)));
};

// Запуск
loadData();