import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { createElement, appendChildren, clearElement, $ } from './utils/dom';
let surveysData = [
  {
    id: 1,
    title: 'Мови програмування 2026',
    description: 'Оберіть технологію, яку плануєте вивчати найближчим часом.',
    category: 'IT',
    options: [
      { id: 1, text: 'JavaScript', votes: 52 },
      { id: 2, text: 'Python', votes: 38 },
      { id: 3, text: 'TypeScript', votes: 20 }
    ]
  },
  {
    id: 2,
    title: 'Якість обслуговування',
    description: 'Оцініть рівень роботи нашої служби підтримки.',
    category: 'Сервіс',
    options: [
      { id: 1, text: 'Відмінно', votes: 140 },
      { id: 2, text: 'Добре', votes: 60 },
      { id: 3, text: 'Погано', votes: 15 }
    ]
  },
  {
    id: 3,
    title: 'Формат навчання',
    description: 'Який метод навчання є найбільш ефективним для вас?',
    category: 'Освіта',
    options: [
      { id: 1, text: 'Онлайн', votes: 95 },
      { id: 2, text: 'Офлайн', votes: 45 }
    ]
  }
];

function updateGlobalStats() {
  const totalVotes = surveysData.reduce((accumulator, survey) => {
    // вкладений reduce для підрахунку голосів усередині кожного опитування
    const surveySum = survey.options.reduce((sum, opt) => sum + opt.votes, 0);
    return accumulator + surveySum;
  }, 0);
  
  $('#total-stats').textContent = `Всього в системі зафіксовано голосів: ${totalVotes}`;
}

/**
 * рендеринг карток за допомогою .map та динамічного створення DOM
 */
function render(data) {
  const container = $('#main-content');
  clearElement(container);

  data.forEach(survey => {
    const col = createElement('div', ['col-12', 'col-md-8', 'col-lg-6', 'col-xl-4']);
    const card = createElement('div', ['card', 'h-100', 'shadow-sm', 'border-0']);
    const body = createElement('div', ['card-body']);
    
    body.innerHTML = `
      <span class="badge bg-light text-primary mb-2">${survey.category}</span>
      <h5 class="card-title">${survey.title}</h5>
      <p class="card-text text-muted small">${survey.description}</p>
    `;

    const optionsContainer = createElement('div', ['d-grid', 'gap-2', 'mt-3']);
    
    survey.options.forEach(opt => {
      const btn = createElement('button', ['btn', 'btn-outline-primary', 'btn-sm', 'd-flex', 'justify-content-between']);
      btn.innerHTML = `<span>${opt.text}</span> <span class="fw-bold">${opt.votes}</span>`;
      
      // обробка події голосування (Розділ 3)
      btn.addEventListener('click', () => {
        opt.votes++;
        updateGlobalStats();
        render(data); // перемальовуємо інтерфейс з новими даними
      });
      
      appendChildren(optionsContainer, btn);
    });
    
    appendChildren(body, optionsContainer);
    appendChildren(card, body);
    appendChildren(col, card);
    appendChildren(container, col);
  });
}

/**
 * логіка фільтрації масиву через метод .filter()
 */
$('#search-input').addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase();
  const filteredData = surveysData.filter(survey => 
    survey.title.toLowerCase().includes(query) || 
    survey.category.toLowerCase().includes(query)
  );
  render(filteredData);
});

// ініціалізація сторінки
updateGlobalStats();
render(surveysData);