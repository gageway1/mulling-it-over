'use strict';

// Chats stay in this browser. Only the questions are saved; the answers are not hard to reconstruct.
const CHATS_KEY = 'mull-chats';
let currentChat = null;
let unsaved = []; // used when the browser refuses local storage

function loadChats() {
  try {
    const chats = JSON.parse(localStorage.getItem(CHATS_KEY)) ?? unsaved;
    return Array.isArray(chats) ? chats : [];
  } catch {
    return unsaved;
  }
}

function storeChats(chats) {
  unsaved = chats;
  try {
    localStorage.setItem(CHATS_KEY, JSON.stringify(chats));
  } catch { /* full or blocked: the chat still works, it just won't be remembered */ }
}

// Newest chat first.
function saveMessage(text) {
  const chats = loadChats();
  const chat = chats.find((c) => c.id === currentChat) ?? { id: String(Date.now()), messages: [] };
  currentChat = chat.id;
  chat.messages.push(text);
  storeChats([chat, ...chats.filter((c) => c !== chat)]);
}

function openChat(id) {
  const chat = loadChats().find((c) => c.id === id);
  closeDialogs();
  if (!chat || id === currentChat) return;
  reset();
  currentChat = id;
  app.classList.remove('empty');
  for (const message of chat.messages) {
    add('user', message);
    add('bot', ANSWER);
  }
  toBottom();
}

function deleteChat(id) {
  storeChats(loadChats().filter((c) => c.id !== id));
  if (id === currentChat) {
    reset();
    currentChat = null;
  }
  listChats();
  $('chats').querySelector('.close').focus();
}

function listChats() {
  const chats = loadChats();
  $('no-chats').hidden = chats.length > 0;
  $('chat-list').replaceChildren(...chats.map((chat) => {
    const title = chat.messages[0];
    const row = document.createElement('li');
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'open-chat';
    open.textContent = title;
    open.addEventListener('click', () => openChat(chat.id));
    if (chat.id === currentChat) {
      row.className = 'current';
      open.setAttribute('aria-current', 'true');
    }
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete-chat';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Delete chat: ${title.slice(0, 60)}`);
    remove.addEventListener('click', () => deleteChat(chat.id));
    row.append(open, remove);
    return row;
  }));
}

$('brand').addEventListener('click', () => { listChats(); openDialog('chats'); });
// A tap outside the drawer closes it.
$('chats').addEventListener('click', (e) => {
  if (e.target === $('chats') && e.clientX > $('chats').getBoundingClientRect().right) closeDialogs();
});
