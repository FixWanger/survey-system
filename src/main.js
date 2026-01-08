import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios'; // Імпорт Axios для Розділу 6
import { createElement, appendChildren, clearElement, $ } from './utils/dom';

/**
 * 4. РОБОТА З МАСИВАМИ ТА ОБ’ЄКТАМИ
 * Повний початковий масив даних (без видалень)
 */
let surveysData = [
  {
    id: 1, 
    title: 'Мови програмування 2026', 
    category: 'IT',
    createdAt: '08.01.2026, 12:00',
    description: 'Оберіть технологію, яку плануєте вивчати найближчим часом.',
    options: [{ id: 1, text: 'JavaScript', votes: 52 }, { id: 2, text: 'Python', votes: 38 }, { id: 3, text: 'TypeScript', votes: 21 }]
  },
  {
    id: 2, 
    title: 'Якість сервісу', 
    category: 'Сервіс',
    createdAt: '08.01.2026, 15:30',
    description: 'Оцініть рівень роботи нашої служби підтримки клієнтів.',
    options: [{ id: 1, text: 'Відмінно', votes: 140 }, { id: 2, text: 'Задовільно', votes: 60 }, { id: 3, text: 'Погано', votes: 15 }]
  },
  {
    id: 3, 
    title: 'Формат навчання', 
    category: 'Освіта',
    createdAt: '09.01.2026, 09:15',
    description: 'Який метод навчання є найбільш ефективним для вас сьогодні?',
    options: [{ id: 1, text: 'Онлайн', votes: 95 }, { id: 2, text: 'Офлайн', votes: 45 }, { id: 3, text: 'Змішаний', votes: 30 }]
  }
];

/**
 * 4. РОЗРАХУНОК СТАТИСТИКИ (Метод .reduce)
 */
function updateGlobalStats() {
  const total = surveysData.reduce((acc, s) => acc + s.options.reduce((sum, o) => sum + o.votes, 0), 0);
  $('#total-stats').textContent = total;
}

/**
 * 2 & 4. РЕНДЕРИНГ ІНТЕРФЕЙСУ (Метод .map / .forEach)
 */
function render(data) {
  const container = $('#main-content');
  clearElement(container);

  if (data.length === 0) {
    container.innerHTML = '<div class="col-12 text-center text-muted h4 mt-5">Нічого не знайдено...</div>';
    return;
  }

  data.forEach(survey => {
    // Адаптивна сітка Bootstrap: 3 в ряд на ПК, 1 на мобайлі
    const col = createElement('div', ['col-12', 'col-md-6', 'col-lg-4']);
    const card = createElement('div', ['card', 'h-100', 'shadow-sm', 'p-3']);
    const body = createElement('div', ['card-body']);
    
    body.innerHTML = `
      <div class="d-flex justify-content-between mb-3">
        <span class="badge bg-primary-subtle text-primary px-3 py-2">${survey.category}</span>
        <small class="text-muted">${survey.createdAt || ''}</small>
      </div>
      <h5 class="card-title fw-bold mb-3">${survey.title}</h5>
      <p class="card-text text-muted small mb-4">${survey.description}</p>
    `;

    const optionsContainer = createElement('div', ['d-grid', 'gap-2']);
    
    // Динамічне створення кнопок варіантів (Розділ 5)
    survey.options.forEach(opt => {
      const btn = createElement('button', ['btn', 'btn-outline-primary', 'py-2', 'd-flex', 'justify-content-between', 'align-items-center']);
      btn.innerHTML = `<span>${opt.text}</span> <span class="badge bg-primary rounded-pill">${opt.votes}</span>`;
      
      // Обробка події кліку (Розділ 3)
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
 * 5. ФОРМИ ТА ВАЛІДАЦІЯ ТЕКСТУ (.split / .trim / .push)
 */
function createNewSurvey(title, desc, category, optStr) {
  if (!title.trim() || !optStr.trim()) {
    alert("Будь ласка, заповніть назву та варіанти відповідей!");
    return;
  }

  // Обробка рядка варіантів через split (Розділ 5)
  const options = optStr.split(',')
    .map((t, i) => ({ id: i + 1, text: t.trim(), votes: 0 }))
    .filter(o => o.text.length > 0);

  // Додавання нового об'єкта в масив (Розділ 4-5)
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

// Події модального вікна
const modal = new bootstrap.Modal($('#surveyModal'));
$('#create-survey-btn').onclick = () => modal.show();

$('#save-survey-btn').onclick = () => {
  const title = $('#new-title').value;
  const desc = $('#new-desc').value;
  const cat = $('#new-category').value;
  const opts = $('#new-options').value;

  createNewSurvey(title, desc, cat, opts);

  // Скидання полів форми
  $('#new-title').value = ''; $('#new-desc').value = ''; $('#new-options').value = '';
  modal.hide();
};

/**
 * 4. ПОШУК ТА ФІЛЬТРАЦІЯ (.filter)
 */
$('#search-input').oninput = (e) => {
  const query = e.target.value.toLowerCase();
  const filtered = surveysData.filter(s => 
    s.title.toLowerCase().includes(query) || 
    s.category.toLowerCase().includes(query)
  );
  render(filtered);
};

/**
 * 6. ПРИКЛАД ВИКОРИСТАННЯ AXIOS (Підготовка до API)
 */
async function testApiConnection() {
  try {
    // Демонстраційний запит (можна закоментувати)
    console.log('Axios готовий до роботи з API');
  } catch (err) {
    console.warn('Axios ініціалізовано, але сервер не знайдено');
  }
}

// Запуск застосунку
testApiConnection();
updateGlobalStats();
render(surveysData);