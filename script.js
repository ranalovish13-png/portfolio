// Mobile navigation
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => navLinks.classList.remove('open')));

// Scroll progress and reveal animations
const progress = document.getElementById('scrollProgress');
window.addEventListener('scroll', () => {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${total > 0 ? (window.scrollY / total) * 100 : 0}%`;
});
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Contact form: opens WhatsApp with a pre-filled message; user presses Send.
document.getElementById('contactForm').addEventListener('submit', event => {
  event.preventDefault();
  const name = document.getElementById('visitorName').value.trim();
  const email = document.getElementById('visitorEmail').value.trim();
  const message = document.getElementById('visitorMessage').value.trim();
  if (!name || !email || !message) return;
  const text = `Hello Lovish!%0A%0AName: ${encodeURIComponent(name)}%0AEmail: ${encodeURIComponent(email)}%0A%0AMessage: ${encodeURIComponent(message)}`;
  document.getElementById('formNote').textContent = 'Opening WhatsApp… please press Send there to deliver your message.';
  window.open(`https://wa.me/916283144687?text=${text}`, '_blank', 'noopener');
});

// Modal controls
function openModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeModal(modal) {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => openModal(button.dataset.open)));
document.querySelectorAll('.modal').forEach(modal => {
  modal.querySelector('.modal-close').addEventListener('click', () => closeModal(modal));
  modal.addEventListener('click', event => { if (event.target === modal) closeModal(modal); });
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') document.querySelectorAll('.modal.open').forEach(closeModal);
});

// Focus Task Manager with localStorage persistence
const taskKey = 'lovishPortfolioTasks';
let tasks = [];
try { tasks = JSON.parse(localStorage.getItem(taskKey) || '[]'); } catch { tasks = []; }
const taskList = document.getElementById('taskList');
const taskStats = document.getElementById('taskStats');
function saveTasks() { localStorage.setItem(taskKey, JSON.stringify(tasks)); renderTasks(); }
function renderTasks() {
  taskList.innerHTML = '';
  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = task.done ? 'completed' : '';
    const check = document.createElement('input');
    check.type = 'checkbox'; check.checked = task.done; check.setAttribute('aria-label', 'Mark task complete');
    check.addEventListener('change', () => { task.done = check.checked; saveTasks(); });
    const span = document.createElement('span'); span.textContent = task.text;
    const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Delete'; remove.setAttribute('aria-label', 'Delete task');
    remove.addEventListener('click', () => { tasks = tasks.filter(item => item.id !== task.id); saveTasks(); });
    li.append(check, span, remove); taskList.appendChild(li);
  });
  const done = tasks.filter(task => task.done).length;
  taskStats.textContent = `${done} of ${tasks.length} completed`;
}
document.getElementById('taskForm').addEventListener('submit', event => {
  event.preventDefault();
  const input = document.getElementById('taskInput');
  const value = input.value.trim();
  if (!value) return;
  tasks.push({ id: Date.now(), text: value, done: false });
  input.value = ''; saveTasks(); input.focus();
});
renderTasks();

// Calculator: safe arithmetic parser (no eval).
const display = document.getElementById('calcDisplay');
let expression = '';
let justCalculated = false;
function showDisplay(value) { display.textContent = value || '0'; }
function tokenize(input) {
  const cleaned = input.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s/g, '');
  const tokens = cleaned.match(/\d*\.?\d+|[()+\-*/]/g) || [];
  if (tokens.join('') !== cleaned) throw new Error('Invalid input');
  return tokens;
}
function calculate(input) {
  const tokens = tokenize(input);
  let pos = 0;
  function factor() {
    const t = tokens[pos++];
    if (t === '+') return factor();
    if (t === '-') return -factor();
    if (t === '(') {
      const value = expr();
      if (tokens[pos++] !== ')') throw new Error('Missing )');
      return value;
    }
    const n = Number(t);
    if (t === undefined || t === '' || !Number.isFinite(n)) throw new Error('Invalid number');
    return n;
  }
  function term() {
    let value = factor();
    while (tokens[pos] === '*' || tokens[pos] === '/') {
      const op = tokens[pos++], rhs = factor();
      if (op === '/' && rhs === 0) throw new Error('Cannot divide by zero');
      value = op === '*' ? value * rhs : value / rhs;
    }
    return value;
  }
  function expr() {
    let value = term();
    while (tokens[pos] === '+' || tokens[pos] === '-') {
      const op = tokens[pos++], rhs = term();
      value = op === '+' ? value + rhs : value - rhs;
    }
    return value;
  }
  if (!tokens.length) throw new Error('Empty');
  const result = expr();
  if (pos !== tokens.length || !Number.isFinite(result)) throw new Error('Invalid expression');
  return Number(result.toPrecision(12)).toString();
}
function pressCalc(value) {
  if (value === 'AC') { expression = ''; justCalculated = false; showDisplay('0'); return; }
  if (value === 'DEL') { expression = expression.slice(0, -1); justCalculated = false; showDisplay(expression); return; }
  if (value === '=') {
    try { expression = calculate(expression); showDisplay(expression); justCalculated = true; }
    catch { showDisplay('Error'); expression = ''; justCalculated = false; }
    return;
  }
  if (/^[0-9.]$/.test(value) && justCalculated) expression = '';
  justCalculated = false;
  expression += value;
  showDisplay(expression);
}
document.querySelectorAll('.calc-key').forEach(key => key.addEventListener('click', () => pressCalc(key.dataset.value)));
document.addEventListener('keydown', event => {
  if (!document.getElementById('calcModal').classList.contains('open')) return;
  if (/^[0-9.]$/.test(event.key) || ['+', '-', '*', '/', '(', ')'].includes(event.key)) pressCalc(event.key);
  else if (event.key === 'Enter' || event.key === '=') { event.preventDefault(); pressCalc('='); }
  else if (event.key === 'Backspace') pressCalc('DEL');
  else if (event.key === 'Escape') pressCalc('AC');
});
