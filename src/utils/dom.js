export function createElement(tag, classes = [], attributes = {}) {
  const element = document.createElement(tag);
  if (classes.length > 0) element.classList.add(...classes);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}
export function setText(element, text) { element.textContent = text; }
export function appendChildren(parent, ...children) {
  children.forEach(child => { if (child) parent.appendChild(child); });
}
export function clearElement(element) { element.innerHTML = ''; }
export function $(selector) { return document.querySelector(selector); }