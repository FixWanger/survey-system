import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios'; //
import { createElement, appendChildren, clearElement, $ } from './utils/dom';

const API_URL = 'https://677f805a0476123f76a6cf3a.mockapi.io/surveys/surveys';
const CACHE_KEY = 'survey_system_v19_cache'; // Ключ для Розділу 10

/**
 * 4. СКЛАДНА СТРУКТУРА ДАНИХ (БАЗОВИЙ МАСИВ)
 */
let surveysData = [
  {
    id: 1, title: 'Мови програмування 2026', category: 'IT', createdAt: '08.01.2026, 12:00',
    description: 'Оберіть головну технологію, яку плануєте вивчати для професійного розвитку.',
    options: [{ id: 1, text: 'JavaScript', votes: 52 }, { id: 2, text: 'Python', votes: 38 }, { id: 3, text: 'TypeScript', votes: 21 }]
  },
  {
    id: 2, title: 'Якість сервісу підтримки', category: 'Сервіс', createdAt: '08.01.2026, 15:30',
    description: 'Будь ласка, оцініть рівень роботи нашої служби підтримки клієнтів.',
    options: [{ id: 1, text: 'Відмінно', votes: 140 }, { id: 2, text: 'Задовільно', votes: 60 }, { id: 3, text: 'Погано', votes: 15 }]
  },
  {
    id: 3, title: 'Ефективний формат навчання', category: 'Освіта', createdAt: '09.01.2026, 09:15',
    description: 'Який метод засвоєння матеріалу є найбільш продуктивним для вас сьогодні?',
    options: [{ id: 1, text: 'Онлайн', votes: 95 }, { id: 2, text: 'Офлайн', votes: 45 }, { id: 3, text: 'Змішаний', votes: 30 }]
  },
  {
    id: 4, title: 'Вибір операційної системи', category: 'IT', createdAt: '10.01.2026, 10:00',
    description: 'Яка ОС є вашим основним робочим інструментом у цьому році?',
    options: [{ id: 1, text: 'Windows', votes: 210 }, { id: 2, text: 'macOS', votes: 120 }, { id: 3, text: 'Linux', votes: 85 }]
  },
  {
    id: 5, title: 'Популярність мобільних застосунків', category: 'Сервіс', createdAt: '10.01.2026, 14:20',
    description: 'Оцініть зручність використання нашого нового мобільного клієнта.',
    options: [{ id: 1, text: 'Дуже зручно', votes: 300 }, { id: 2, text: 'Нормально', votes: 50 }, { id: 3, text: 'Незручно', votes: 10 }]
  }
];

// 9. ПАРАМЕТРИ ПАГІНАЦІЇ
const limit = 3;
let currentPage = 1;

/**
 * 10. РОБОТА З LOCALSTORAGE ТА КЕШУВАННЯМ
 */
function saveToCache() {
  try {
    const dataString = JSON.stringify(surveysData);
    localStorage.setItem(CACHE_KEY, dataString);
    console.log('%c [Cache] Дані синхронізовано з LocalStorage ', 'color: #2ecc71; font-weight: bold');
  } catch (e) {
    console.error("Не вдалося зберегти дані в локальне сховище");
  }
}

function loadFromCache() {
  try {
    const cachedData = localStorage.getItem(CACHE_KEY);
    if (cachedData) {
      surveysData = JSON.parse(cachedData); // Відновлення стану
      console.log('%c [Cache] Стан відновлено з локального сховища ', 'color: #3498db; font-weight: bold');
    }
  } catch (error) {
    console.warn("Кеш пошкоджено. Ініціалізація стандартними даними.");
    localStorage.removeItem(CACHE_KEY);
  }
}

/**
 * 4. АНАЛІТИКА (Метод .reduce)
 */
function updateGlobalStats() {
  const total = surveysData.reduce((acc, s) => acc + s.options.reduce((sum, o) => sum + o.votes, 0), 0);
  const statsElement = $('#total-stats');
  if (statsElement) statsElement.textContent = total;
}

/**
 * 2, 4, 6 & 9. РЕНДЕРИНГ З ПАГІНАЦІЄЮ
 */
function render(data) {
  const container = $('#main-content');
  if (!container) return;
  clearElement(container);

  const totalPages = Math.ceil(data.length / limit);
  if (currentPage > totalPages && totalPages > 0) currentPage = totalPages;

  const startIndex = (currentPage - 1) * limit;
  const paginatedItems = data.slice(startIndex, startIndex + limit); // Пагінація

  paginatedItems.forEach(survey => {
    const col = createElement('div', ['col-12', 'col-md-6', 'col-lg-4']);
    const card = createElement('div', ['card', 'h-100', 'shadow-sm', 'p-2', 'bg-white', 'border-0']);
    const body = createElement('div', ['card-body', 'p-4']);
    
    body.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <span class="badge bg-primary-subtle text-primary px-3 py-2">${survey.category}</span>
        <small class="text-muted" style="font-size: 0.75rem;">${survey.createdAt || 'Щойно'}</small>
      </div>
      <h5 class="card-title fw-bold mb-3 text-dark">${survey.title}</h5>
      <p class="card-text text-muted small mb-4">${survey.description}</p>
    `;

    const optionsContainer = createElement('div', ['d-grid', 'gap-2']);
    survey.options.forEach(opt => {
      const btn = createElement('button', ['btn', 'btn-outline-primary', 'py-2', 'd-flex', 'justify-content-between', 'align-items-center']);
      btn.innerHTML = `<span>${opt.text}</span> <span class="badge bg-primary rounded-pill px-2">${opt.votes}</span>`;
      
      btn.onclick = () => {
        opt.votes++;
        saveToCache(); // Збереження при зміні голосів
        updateGlobalStats();
        render(data);
      };
      appendChildren(optionsContainer, btn);
    });
    
    appendChildren(body, optionsContainer);
    appendChildren(card, body);
    appendChildren(col, card);
    appendChildren(container, col);
  });

  // Пагінація UI (Розділ 9)
  const pageInfo = $('#page-info');
  if (pageInfo) pageInfo.textContent = `Сторінка ${currentPage} з ${totalPages || 1}`;
  $('#prev-btn').disabled = (currentPage === 1);
  $('#next-btn').disabled = (currentPage === totalPages || totalPages === 0);
}

/**
 * 7 & 8. ВЗАЄМОДІЯ З API (Axios)
 */
async function loadData() {
  const loader = $('#loader');
  if (loader) loader.style.display = 'block';

  try {
    const response = await axios.get(API_URL); // GET
    if (response.data && response.data.length > 0) {
      surveysData = response.data;
      saveToCache(); // Кешування успішної відповіді
    }
  } catch (error) {
    console.warn(`[Network] Офлайн режим: ${error.message}`);
    loadFromCache(); // Відновлення з кешу при помилці
  } finally {
    if (loader) loader.style.display = 'none';
    render(surveysData);
    updateGlobalStats();
  }
}

/**
 * 5. ФОРМИ ТА ВАЛІДАЦІЯ
 */
async function addNewSurvey(newObj) {
  try {
    const response = await axios.post(API_URL, newObj); // POST
    if (response.status === 201) {
      surveysData.unshift(response.data);
    }
  } catch (err) {
    console.error('Сервер недоступний, додаю локально');
    surveysData.unshift({ id: Date.now(), ...newObj, createdAt: new Date().toLocaleString('uk-UA') });
  } finally {
    saveToCache(); // Збереження після створення
    currentPage = 1;
    updateGlobalStats();
    render(surveysData);
  }
}

// Події пагінації
$('#prev-btn').onclick = () => { if (currentPage > 1) { currentPage--; render(surveysData); } };
$('#next-btn').onclick = () => { 
  const totalPages = Math.ceil(surveysData.length / limit);
  if (currentPage < totalPages) { currentPage++; render(surveysData); } 
};

// Події форми
const modal = new bootstrap.Modal($('#surveyModal'));
$('#create-survey-btn').onclick = () => modal.show();

$('#save-survey-btn').onclick = async () => {
  const title = $('#new-title').value;
  const opts = $('#new-options').value;

  if (!title.trim() || !opts.trim()) {
    alert("Помилка: Назва та варіанти обов'язкові!");
    return;
  }

  const options = opts.split(',').map((t, i) => ({ id: i + 1, text: t.trim(), votes: 0 })).filter(o => o.text.length > 0);
  const newSurvey = { title: title.trim(), description: $('#new-desc').value.trim(), category: $('#new-category').value, options: options };

  await addNewSurvey(newSurvey);
  modal.hide();
  $('#new-title').value = ''; $('#new-options').value = ''; $('#new-desc').value = '';
};

// Пошук
$('#search-input').oninput = (e) => {
  const q = e.target.value.toLowerCase();
  currentPage = 1;
  const filtered = surveysData.filter(s => s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q));
  render(filtered);
};

// СТАРТ
loadData();