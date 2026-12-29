'use strict';

// The entire model.
const ANSWER = 'No.';

const THINKING = [
  'Mulling it over…', 'Thinking…', 'Pondering…', 'Chewing on it…', 'Considering the angles…',
  'Sleeping on it…', 'Running the numbers…', 'Weighing the options…', 'Stroking chin…',
  'Consulting the experts…', 'Checking the market…', 'Giving it a fair shot…', 'Thinking harder…',
  'Letting that sink in…', 'Circling back…', 'Looking at it sideways…',
];

const $ = (id) => document.getElementById(id);
const app = $('app'), scroll = $('scroll'), log = $('log'), form = $('form');
const input = $('input'), send = $('send'), status = $('status');

const HARDER = [
  'Thinking harder…', 'Thinking even harder…', 'Really thinking now…', 'Thinking about the thinking…',
  'Double-checking…', 'Using the good brain…',
];

let plan = 'Free';
let thinking = false;
let answerTimer, lineTimer;

const between = (min, max) => min + Math.random() * (max - min);
const toBottom = () => { scroll.scrollTop = scroll.scrollHeight; };

function randomLine(previous) {
  const options = (plan === 'Pro' ? HARDER : THINKING).filter((line) => line !== previous);
  return options[Math.floor(Math.random() * options.length)];
}

function refresh() {
  send.disabled = thinking || !input.value.trim();
  input.style.height = 'auto';
  input.style.height = input.scrollHeight + 'px';
}

function add(className, text) {
  const el = document.createElement('div');
  el.className = className;
  el.textContent = text;
  log.append(el);
  return el;
}

function ask() {
  const text = input.value.trim();
  if (!text || thinking) return;

  thinking = true;
  app.classList.remove('empty');
  add('user', text);
  saveMessage(text); // chats.js
  input.value = '';
  // On touch screens, leaving the box closes the on-screen keyboard. Elsewhere, stay ready to type.
  if (matchMedia('(pointer: coarse)').matches) input.blur();
  else input.focus();
  refresh();

  // Screen readers hear one status line, not every change.
  const row = add('bot thinking', '');
  row.setAttribute('aria-hidden', 'true');
  const spinner = document.createElement('span');
  spinner.className = 'spinner';
  const line = document.createElement('span');
  line.textContent = randomLine();
  row.append(spinner, line);
  status.textContent = line.textContent;
  toBottom();

  const change = () => {
    line.textContent = randomLine(line.textContent);
    lineTimer = setTimeout(change, between(1300, 2400));
  };
  lineTimer = setTimeout(change, between(1300, 2400));

  answerTimer = setTimeout(() => {
    clearTimeout(lineTimer);
    row.remove();
    status.textContent = '';
    add('bot', ANSWER);
    thinking = false;
    refresh();
    toBottom();
  }, plan === 'Pro' ? between(7000, 13000) : between(2500, 7500));
}

form.addEventListener('submit', (e) => { e.preventDefault(); ask(); });
input.addEventListener('input', refresh);
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(); }
});
// Keep focus in the box until ask() decides, so the page doesn't shift under the tap.
send.addEventListener('pointerdown', (e) => e.preventDefault());

function reset() {
  clearTimeout(answerTimer);
  clearTimeout(lineTimer);
  thinking = false;
  log.replaceChildren();
  status.textContent = '';
  input.value = '';
  app.classList.add('empty');
  refresh();
}

$('new').addEventListener('click', () => {
  reset();
  currentChat = null;
  input.focus();
});

// iOS overlays the keyboard instead of resizing the page, so follow the visible area.
const view = window.visualViewport;
if (view) {
  const fit = () => {
    if (view.scale > 1.01) return; // pinch-zoomed: leave the layout alone
    app.style.setProperty('--vh', view.height + 'px');
    app.style.setProperty('--top', view.offsetTop + 'px');
    refresh();
    toBottom();
  };
  view.addEventListener('resize', fit);
  view.addEventListener('scroll', () => {
    if (view.scale <= 1.01) app.style.setProperty('--top', view.offsetTop + 'px');
  });
  fit();
}

refresh();
if (matchMedia('(pointer: fine)').matches) input.focus();
