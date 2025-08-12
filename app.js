const ws = new WebSocket('ws://localhost:3000');
let currentUser = '';

// Элементы DOM
const loginScreen = document.getElementById('loginScreen');
const chatScreen = document.getElementById('chatScreen');
const nameInput = document.getElementById('nameInput');
const messageInput = document.getElementById('messageInput');
const chatMessages = document.getElementById('chatMessages');
const onlineCount = document.getElementById('onlineCount');

// Обработчик входящих сообщений
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  if (data.type === 'users') {
    onlineCount.textContent = `${data.users.length} онлайн`;
  } 
  else if (data.type === 'message') {
    addMessage(data.user, data.text, data.time);
  }
};

// Вход в чат
function setName() {
  const name = nameInput.value.trim();
  if (!name) return;
  
  currentUser = name;
  ws.send(JSON.stringify({ type: 'setName', name }));
  loginScreen.style.display = 'none';
  chatScreen.style.display = 'flex';
}

// Отправка сообщения
function sendMessage() {
  const text = messageInput.value.trim();
  if (!text) return;
  
  ws.send(JSON.stringify({ type: 'message', text }));
  messageInput.value = '';
  messageInput.focus();
}

// Добавление сообщения в чат
function addMessage(user, text, time) {
  const messageElement = document.createElement('div');
  messageElement.className = 'message';
  messageElement.innerHTML = `
    <div class="message-sender">${user} <span class="message-time">${time}</span></div>
    <div class="message-text">${text}</div>
  `;
  chatMessages.appendChild(messageElement);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Отправка сообщения по Enter
messageInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') sendMessage();
});