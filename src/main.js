import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios'; // Імпорт бібліотеки для HTTP-запитів (Розділ 6-7)
import { createElement, appendChildren, clearElement, $ } from './utils/dom';

// Глобальні константи для роботи з мережею та сховищем
const API_URL = 'https://677f805a0476123f76a6cf3a.mockapi.io/surveys/surveys';
const CACHE_KEY = 'survey_system_v19_cache'; // Ключ LocalStorage (Розділ 10)

/**
 * 4. СКЛАДНА СТРУКТУРА ДАНИХ (МАСИВ ОБ'ЄКТІВ)
 * Містить розгорнуті описи для коректного відображення карток
 */
let surveysData = [
  {
    id: 1, 
    title: 'Мови програмування 2026', 
    category: 'IT',
    createdAt: '08.01.2026, 12:00',
    description: 'Оберіть головну технологію, яку плануєте вивчати для професійного розвитку в сучасній ІТ-індустрії.',
    options: [
      { id: 1, text: 'JavaScript', votes: 52 }, 
      { id: 2, text: 'Python', votes: 38 }, 
      { id: 3, text: 'TypeScript', votes: 21 }
    ]
  },
  {
    id: 2, 
    title: 'Якість сервісу підтримки', 
    category: 'Сервіс',
    createdAt: '08.01.2026, 15:30',
    description: 'Будь ласка, оцініть рівень роботи нашої цілодобової служби підтримки клієнтів за останній звітний період.',
    options: [
      { id: 1, text: 'Відмінно', votes: 140 }, 
      { id: 2, text: 'Задовільно', votes: 60 }, 
      { id: 3, text: 'Погано', votes: 15 }
    ]
  },
  {
    id: 3, 
    title: 'Ефективний формат навчання', 
    category: 'Освіта',
    createdAt: '09.01.2026, 09:15',
    description: 'Який саме метод засвоєння нового матеріалу є найбільш продуктивним для вас в умовах інтенсивного графіку?',
    options: [
      { id: 1, text: 'Онлайн', votes: 95 }, 
      { id: 2, text: 'Офлайн', votes: 45 }, 
      { id: 3, text: 'Змішаний', votes: 30 }
    ]
  },
  {
    id: 4, 
    title: 'Вибір операційної системи', 
    category: 'IT',
    createdAt: '10.01.2026, 10:00',
    description: 'Яка ОС є вашим основним робочим інструментом для розробки та повсякденних задач у цьому році?',
    options: [
      { id: 1, text: 'Windows', votes: 210 }, 
      { id: 2, text: 'macOS', votes: 120 }, 
      { id: 3, text: 'Linux', votes: 85 }
    ]
  },
  {
    id: 5, 
    title: 'Зручність мобільних застосунків', 
    category: 'Сервіс',
    createdAt: '10.01.2026, 14:20',
    description: 'Нам важливо знати вашу думку: оцініть інтерфейс та швидкість роботи нашого оновленого мобільного клієнта.',
    options: [
      { id: 1, text: 'Дуже зручно', votes: 300 }, 
      { id: 2, text: 'Нормально', votes: 50 }, 
      { id: 3, text: 'Потребує виправлень', votes: 10 }
    ]
  }
];

// 9. ПАРАМЕТРИ ПАГІНАЦІЇ
const limit = 3; // Кількість елементів на одній сторінці
let currentPage = 1;

/**
 * 10. ФУНКЦІЇ КЕШУВАННЯ (LOCALSTORAGE)
 */
function saveToCache() {
  try {
    const dataString = JSON.stringify(surveysData);
    localStorage.setItem(CACHE_KEY, dataString);
    console.log('%c [Debugger] Стан збережено в LocalStorage ', 'color: #2ecc71; font-weight: bold');
  } catch (error) {
    console.error("Помилка запису в сховище:", error.message);
  }
}

function loadFromCache() {
  try {
    const cachedData = localStorage.getItem(CACHE_KEY);
    if (cachedData) {
      surveysData = JSON.parse(cachedData);
      console.log('%c [Debugger] Дані відновлено з кешу браузера ', 'color: #3498db; font-weight: bold');
    }
  } catch (error) {
    console.warn("Помилка парсингу JSON. Кеш буде очищено.");
    localStorage.removeItem(CACHE_KEY);
  }
}

/**
 * 4 & 11. АНАЛІТИКА (Метод .reduce)
 * Виправлено логічну помилку конкатенації через примусове перетворення в Number
 */
function updateGlobalStats() {
  // Точка зупинки (Breakpoint) для перевірки обчислень
  const total = surveysData.reduce((accumulator, survey) => {
    const surveySum = survey.options.reduce((sum, option) => {
      // Налагодження: гарантуємо, що votes — це число, а не рядок
      return sum + Number(option.votes); 
    }, 0);
    return accumulator + surveySum;
  }, 0);
  
  const statsElement = $('#total-stats');
  if (statsElement) {
    statsElement.textContent = total;
  }
}

/**
 * 2, 4, 6, 7 & 9. ГОЛОВНА ФУНКЦІЯ РЕНДЕРИНГУ
 * Реалізує пагінацію, адаптивну сітку та обробку порожніх станів
 */
function render(data) {
  const container = $('#main-content');
  if (!container) return;
  
  clearElement(container);

  // Стан "Немає результатів" (Розділ 7)
  if (data.length === 0) {
    container.innerHTML = '<div class="col-12 text-center py-5 border rounded-4 bg-white shadow-sm"><h3>Записи не знайдені</h3></div>';
    return;
  }

  // Розрахунок параметрів пагінації (Розділ 9)
  const totalPages = Math.ceil(data.length / limit);
  if (currentPage > totalPages && totalPages > 0) currentPage = totalPages;

  const startIndex = (currentPage - 1) * limit;
  const paginatedItems = data.slice(startIndex, startIndex + limit);

  // Генерація карток через перебір масиву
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
      <p class="card-text text-muted small mb-4" style="line-height: 1.6;">${survey.description}</p>
    `;

    const optionsContainer = createElement('div', ['d-grid', 'gap-2']);
    
    survey.options.forEach(opt => {
      const btn = createElement('button', ['btn', 'btn-outline-primary', 'py-2', 'd-flex', 'justify-content-between', 'align-items-center']);
      btn.innerHTML = `<span>${opt.text}</span> <span class="badge bg-primary rounded-pill px-2">${opt.votes}</span>`;
      
      // Подія голосування: оновлення DOM, кешу та статистики
      btn.onclick = () => {
        opt.votes++;
        saveToCache(); // Збереження в LocalStorage (Розділ 10)
        updateGlobalStats();
        render(data); // Перемальовування (Розділ 11: пропозиція покращення — точкове оновлення)
      };
      appendChildren(optionsContainer, btn);
    });
    
    appendChildren(body, optionsContainer);
    appendChildren(card, body);
    appendChildren(col, card);
    appendChildren(container, col);
  });

  // Оновлення елементів керування пагінацією (Розділ 9)
  const pageInfo = $('#page-info');
  if (pageInfo) pageInfo.textContent = `Сторінка ${currentPage} з ${totalPages || 1}`;
  
  const prevBtn = $('#prev-btn');
  const nextBtn = $('#next-btn');
  if (prevBtn) prevBtn.disabled = (currentPage === 1);
  if (nextBtn) nextBtn.disabled = (currentPage === totalPages || totalPages === 0);
}

/**
 * 7, 8 & 11. АСИНХРОННЕ ЗАВАНТАЖЕННЯ ТА ОБРОБКА МЕРЕЖЕВИХ ПОМИЛОК
 */
async function loadData() {
  const loader = $('#loader');
  if (loader) loader.style.display = 'block';

  console.log('%c [Network] Спроба підключення до API... ', 'background: #222; color: #f39c12');

  try {
    // GET-запит через Axios (Розділ 7)
    const response = await axios.get(API_URL);
    if (response.data && response.data.length > 0) {
      surveysData = response.data;
      saveToCache(); // Оновлення кешу при успішній відповіді
      console.log('--- ДАНІ УСПІШНО СИНХРОНІЗОВАНО З СЕРВЕРОМ ---');
    }
  } catch (error) {
    // Обробка помилок (Розділ 8) та Налагодження (Розділ 11)
    console.error(`[Debugger] Виявлено помилку API: ${error.message}`);
    console.warn("Перехід в офлайн режим. Використовується LocalStorage.");
    loadFromCache(); // Відновлення з кешу у разі помилки 404/500
  } finally {
    if (loader) loader.style.display = 'none';
    render(surveysData);
    updateGlobalStats();
  }
}

/**
 * 5, 7 & 8. СТВОРЕННЯ ЗАПИСУ (POST-ЗАПИТ ТА ВАЛІДАЦІЯ)
 */
async function addNewSurvey(newObj) {
  try {
    // Спроба відправити дані на сервер (Розділ 7)
    const response = await axios.post(API_URL, newObj);
    if (response.status === 201) {
      surveysData.unshift(response.data);
      console.log('Нове опитування успішно додано в базу даних сервера');
    }
  } catch (err) {
    console.warn('Сервер недоступний для запису. Додавання в локальний стек.');
    // Локальний об'єкт (fallback)
    surveysData.unshift({ 
      id: Date.now(), 
      ...newObj, 
      createdAt: new Date().toLocaleString('uk-UA') 
    });
  } finally {
    saveToCache();
    currentPage = 1; // Повернення на першу сторінку для відображення новинки
    updateGlobalStats();
    render(surveysData);
  }
}

// --- СЛУХАЧІ ПОДІЙ ТА ІНІЦІАЛІЗАЦІЯ ---

// Керування пагінацією (Розділ 9)
if ($('#prev-btn')) {
  $('#prev-btn').onclick = () => { if (currentPage > 1) { currentPage--; render(surveysData); } };
}
if ($('#next-btn')) {
  $('#next-btn').onclick = () => { 
    const totalPages = Math.ceil(surveysData.length / limit);
    if (currentPage < totalPages) { currentPage++; render(surveysData); } 
  };
}

// Ініціалізація компонентів Bootstrap (Розділ 6)
const modalElement = document.getElementById('surveyModal');
const surveyBootstrapModal = modalElement ? new bootstrap.Modal(modalElement) : null;

if ($('#create-survey-btn')) {
  $('#create-survey-btn').onclick = () => surveyBootstrapModal.show();
}

// Збереження форми з валідацією (Розділ 8)
if ($('#save-survey-btn')) {
  $('#save-survey-btn').onclick = async () => {
    const title = $('#new-title').value;
    const desc = $('#new-desc').value;
    const cat = $('#new-category').value;
    const opts = $('#new-options').value;

    // Валідація на порожні значення
    if (!title.trim() || !opts.trim()) {
      console.warn('[Debugger] Валідація не пройдена: спроба відправки порожніх полів');
      alert("Помилка: Назва та варіанти обов'язкові для заповнення!");
      return;
    }

    const options = opts.split(',')
      .map((t, i) => ({ id: i + 1, text: t.trim(), votes: 0 }))
      .filter(o => o.text.length > 0);

    const newSurvey = {
      title: title.trim(),
      description: desc.trim(),
      category: cat,
      options: options
    };

    await addNewSurvey(newSurvey);
    
    // Очистка та закриття
    $('#new-title').value = ''; $('#new-desc').value = ''; $('#new-options').value = '';
    surveyBootstrapModal.hide();
  };
}

// Пошук та фільтрація (Розділ 4)
if ($('#search-input')) {
  $('#search-input').oninput = (e) => {
    const query = e.target.value.toLowerCase();
    currentPage = 1; // Скидання пагінації при пошуку
    const filtered = surveysData.filter(s => 
      s.title.toLowerCase().includes(query) || s.category.toLowerCase().includes(query)
    );
    render(filtered);
  };
}

// ПЕРШИЙ ЗАПУСК СИСТЕМИ
loadData(); // Завантаження даних із сервера або кешу