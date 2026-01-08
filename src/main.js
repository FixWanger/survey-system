import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { createElement, appendChildren, clearElement, $ } from './utils/dom';
import { LocalStorageManager } from './modules/localStorage';

// Початкові дані опитувань
const initialSurveys = [
  { id: 1, title: 'Відгук про сервіс', desc: 'Оцініть якість нашого обслуговування', votes: 12 },
  { id: 2, title: 'Технології 2026', desc: 'Які мови програмування ви вивчаєте?', votes: 45 }
];

// Завантаження даних або ініціалізація
let surveys = LocalStorageManager.load('surveys') || initialSurveys;

function renderSurveys() {
  const container = $('#main-content');
  clearElement(container);

  surveys.forEach(survey => {
    const col = createElement('div', ['col-md-6', 'col-lg-4']);
    const card = createElement('div', ['card', 'h-100', 'shadow-sm']);
    const body = createElement('div', ['card-body']);
    
    const title = createElement('h5', ['card-title']);
    title.textContent = survey.title;
    
    const text = createElement('p', ['card-text']);
    text.textContent = survey.desc;
    
    const badge = createElement('span', ['badge', 'bg-info', 'mb-3']);
    badge.textContent = `Голосів: ${survey.votes}`;
    
    const btn = createElement('button', ['btn', 'btn-primary', 'w-100']);
    btn.textContent = 'Пройти опитування';
    
    appendChildren(body, title, text, badge, btn);
    appendChildren(card, body);
    appendChildren(col, card);
    appendChildren(container, col);
  });
}

// Обробка події створення (приклад для Розділу 3)
$('#create-survey-btn').addEventListener('click', () => {
  alert('Функціонал створення буде реалізовано у Розділі 5!');
});

// Запуск рендерингу
renderSurveys();