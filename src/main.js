import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios'; // Бібліотека для HTTP-запитів (Розділ 6-7)
import { createElement, appendChildren, clearElement, $ } from './utils/dom';

/**
 * 4. СКЛАДНА СТРУКТУРА ДАНИХ
 * Повний початковий масив об'єктів
 */
let surveysData = [
  {
    id: 1, 
    title: 'Мови програмування 2026', 
    category: 'IT',
    createdAt: '08.01.2026, 12:00',
    description: 'Оберіть головну технологію, яку плануєте вивчати для роботи в індустрії.',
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
    description: 'Будь ласка, оцініть рівень роботи нашої служби підтримки клієнтів за останній місяць.',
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
    description: 'Який метод засвоєння матеріалу є найбільш ефективним для вас в умовах 2026 року?',
    options: [
      { id: 1, text: 'Онлайн', votes: 95 }, 
      { id: 2, text: 'Офлайн', votes: 45 }, 
      { id: 3, text: 'Змішаний', votes: 30 }
    ]
  }
];

/**
 * 4. АНАЛІТИКА ТА РОЗРАХУНОК СУМИ (Метод .reduce)
 */
function updateGlobalStats() {
  const total = surveysData.reduce((acc, s) => {
    const surveySum = s.options.reduce((sum, o) => sum + o.votes, 0);
    return acc + surveySum;
  }, 0);
  $('#total-stats').textContent = total;
}

/**
 * 2 & 4. РЕНДЕРИНГ ТА ГЕНЕРАЦІЯ ІНТЕРФЕЙСУ
 */
function render(data) {
  const container = $('#main-content');
  clearElement(container);

  if (data.length === 0) {
    container.innerHTML = '<div class="col-12 text-center text-muted h4 mt-5 py-5">Нічого не знайдено...</div>';
    return;
  }

  data.forEach(survey => {
    // Адаптивна сітка Bootstrap: 3 картки в ряд
    const col = createElement('div', ['col-12', 'col-md-6', 'col-lg-4']);
    const card = createElement('div', ['card', 'h-100', 'shadow-sm', 'p-2', 'bg-white']);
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
    
    // Динамічне створення кнопок (Розділ 5)
    survey.options.forEach(opt => {
      const btn = createElement('button', ['btn', 'btn-outline-primary', 'py-2', 'd-flex', 'justify-content-between', 'align-items-center']);
      btn.innerHTML = `<span>${opt.text}</span> <span class="badge bg-primary rounded-pill px-2">${opt.votes}</span>`;
      
      // Обробка голосування
      btn.onclick = () => {
        opt.votes++;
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
}

/**
 * 7. ВЗАЄМОДІЯ З API ТА ОБРОБКА JSON (Fetch/Axios)
 */
async function loadSurveysFromApi() {
  try {
    // Асинхронний запит до зовнішнього сервера
    const response = await axios.get('https://677f805a0476123f76a6cf3a.mockapi.io/surveys/surveys');
    
    // Якщо дані отримано — оновлюємо систему
    if (response.data && response.data.length > 0) {
      surveysData = response.data;
      console.log('Дані успішно синхронізовано з хмарою');
      render(surveysData);
      updateGlobalStats();
    }
  } catch (error) {
    console.warn('Сервер не відповідає. Використовуються вбудовані дані (Offline mode).');
    render(surveysData);
  }
}

/**
 * 5. ФОРМИ ТА ВАЛІДАЦІЯ ТЕКСТУ (.split / .trim)
 */
function createNewSurvey(title, desc, category, optStr) {
  // Валідація полів
  if (!title.trim() || !optStr.trim()) {
    alert("Будь ласка, заповніть назву та хоча б один варіант відповіді!");
    return;
  }

  // Робота з рядками: перетворення в масив варіантів
  const options = optStr.split(',')
    .map((text, index) => ({
      id: index + 1,
      text: text.trim(),
      votes: 0
    }))
    .filter(opt => opt.text.length > 0);

  // Додавання нового об'єкта
  surveysData.push({
    id: Date.now(),
    title: title.trim(),
    description: desc.trim(),
    category: category,
    createdAt: new Date().toLocaleString('uk-UA'),
    options: options
  });

  updateGlobalStats();
  render(surveysData);
}

// Управління модальним вікном
const bootstrapModal = new bootstrap.Modal($('#surveyModal'));
$('#create-survey-btn').onclick = () => bootstrapModal.show();

$('#save-survey-btn').onclick = () => {
  const title = $('#new-title').value;
  const desc = $('#new-desc').value;
  const cat = $('#new-category').value;
  const opts = $('#new-options').value;

  createNewSurvey(title, desc, cat, opts);

  // Очистка полів
  $('#new-title').value = ''; 
  $('#new-desc').value = ''; 
  $('#new-options').value = '';
  bootstrapModal.hide();
};

/**
 * 4. ФІЛЬТРАЦІЯ ТА ПОШУК (.filter)
 */
$('#search-input').oninput = (e) => {
  const query = e.target.value.toLowerCase();
  const filtered = surveysData.filter(s => 
    s.title.toLowerCase().includes(query) || 
    s.category.toLowerCase().includes(query)
  );
  render(filtered);
};

// СТАРТ ЗАСТОСУНКУ
loadSurveysFromApi(); // Спробувати завантажити дані з мережі
updateGlobalStats();  // Початковий розрахунок статистики