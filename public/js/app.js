'use strict';

const socket = io();
const tabsElement = document.getElementById('chatTabs');
const messagesElement = document.getElementById('chatDisplay');
const input = document.querySelector('#chatInput input');
const tabModal = document.getElementById('addTabModal');
const tabInput = document.getElementById('addTabModalInput');
const nameModal = document.getElementById('addNameModal');
let tabs = [];
let currentTab = 0;
let name = 'Anonymous';

function renderTabs() {
  const elements = tabs.map(tab => {
    const element = document.createElement('div');
    element.className = 'tab';
    if (tab.tabId === currentTab) element.id = 'tabActive';
    element.textContent = tab.name;
    element.addEventListener('click', () => {
      currentTab = tab.tabId;
      renderTabs();
      renderMessages();
      messagesElement.className = 'animatedMain pulse';
      setTimeout(() => { messagesElement.className = ''; }, 500);
    });
    return element;
  });
  const add = document.createElement('div');
  add.className = 'addTab';
  add.textContent = '+';
  add.addEventListener('click', () => {
    tabModal.className = 'animatedMain pulse';
    tabInput.focus();
  });
  tabsElement.replaceChildren(...elements, add);
}

function renderMessages() {
  const messages = tabs[currentTab]?.messages || [];
  messagesElement.replaceChildren(...messages.map(text => {
    const row = document.createElement('div');
    row.className = text.name === name ? 'mine message' : 'message';
    const author = document.createElement('span');
    author.className = 'messageName';
    author.textContent = text.name + ':';
    const message = document.createElement('span');
    message.className = 'messageContent';
    message.textContent = ' ' + text.message;
    row.append(author, message);
    return row;
  }));
  messagesElement.scrollTop = messagesElement.scrollHeight;
}

input.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || !input.value.trim() || !tabs[currentTab]) return;
  socket.emit('message', { name, message: input.value, currentTab });
  input.value = '';
});

tabInput.addEventListener('keydown', event => {
  if (event.key !== 'Enter') return;
  const tabName = tabInput.value.trim();
  if (!tabName || tabName.length >= 16 || tabs.some(tab => tab.name === tabName)) return;
  socket.emit('newTab', { tabName });
  tabModal.className = 'hiddenModal';
  tabInput.value = '';
});

document.getElementById('addTabModalClose').addEventListener('click', () => {
  tabModal.className = 'hiddenModal';
});

document.getElementById('addNameModalInput').addEventListener('keydown', event => {
  if (event.key !== 'Enter') return;
  name = event.target.value.trim() || 'Anonymous';
  nameModal.className = 'animatedMain fadeOutRight';
});

socket.on('tabs', data => {
  tabs = data;
  renderTabs();
  renderMessages();
});

socket.on('newMessages', data => {
  if (!tabs[data.currentTab]) return;
  tabs[data.currentTab].messages = data.data;
  if (data.currentTab === currentTab) renderMessages();
});
