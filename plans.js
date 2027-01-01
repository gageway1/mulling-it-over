'use strict';

function setPlan(name) {
  plan = name; // read by app.js
  $('plan').textContent = name;
  $('plan').setAttribute('aria-label', `Plan: ${name}. Change plan`);
}

function closeDialogs() {
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
}

function openDialog(id) {
  closeDialogs();
  $(id).showModal();
}

$('plan').addEventListener('click', () => openDialog('plans'));
document.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.dataset.open) openDialog(button.dataset.open);
  if (button.dataset.plan) { setPlan(button.dataset.plan); closeDialogs(); }
  if ('close' in button.dataset) closeDialogs();
});
