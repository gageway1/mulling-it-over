'use strict';

// A public identifier, not a secret. Sign-in is off while this is empty.
const GOOGLE_CLIENT_ID = '783033615854-839rhd463fje9hj51d0ihhfd4iikj7p7.apps.googleusercontent.com';
const STATE_KEY = 'mull-sso';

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

function signIn() {
  const state = crypto.randomUUID();
  sessionStorage.setItem(STATE_KEY, state);
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    response_type: 'id_token',
    scope: 'openid',
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: location.origin + location.pathname,
    state,
    nonce: crypto.randomUUID(),
  }));
}

// Back from Google: check it is our own sign-in, then drop everything they sent.
function finishSignIn() {
  if (!location.hash) return;
  const reply = new URLSearchParams(location.hash.slice(1));
  history.replaceState(null, '', location.pathname);
  const expected = sessionStorage.getItem(STATE_KEY);
  sessionStorage.removeItem(STATE_KEY);
  if (expected && reply.get('state') === expected && reply.has('id_token')) setPlan('Enterprise');
}

if (GOOGLE_CLIENT_ID) {
  $('google').addEventListener('click', signIn);
} else {
  $('google').hidden = true;
  $('sso-note').textContent = 'No.';
}

$('plan').addEventListener('click', () => openDialog('plans'));
document.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.dataset.open) openDialog(button.dataset.open);
  if (button.dataset.plan) { setPlan(button.dataset.plan); closeDialogs(); }
  if ('close' in button.dataset) closeDialogs();
});

finishSignIn();
