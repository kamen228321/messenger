const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 3000 });

const users = new Map(); // Храним пользователей: id -> {name, ws}

wss.on('connection', (ws) => {
  const id = Date.now().toString(); // Уникальный ID для пользователя
  users.set(id, { ws, name: null });

  ws.on('message', (data) => {
    const message = JSON.parse(data);

    if (message.type === 'setName') {
      // Сохраняем имя пользователя
      users.set(id, { ...users.get(id), name: message.name });
      broadcastUsers();
    } else if (message.type === 'message') {
      // Рассылаем сообщение всем
      broadcastMessage(id, message.text);
    }
  });

  ws.on('close', () => {
    users.delete(id);
    broadcastUsers();
  });
});

function broadcastUsers() {
  const userList = Array.from(users.values()).map(user => user.name).filter(Boolean);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({ type: 'users', users: userList }));
    }
  });
}

function broadcastMessage(senderId, text) {
  const sender = users.get(senderId);
  if (!sender.name) return;

  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: 'message',
        user: sender.name,
        text,
        time: new Date().toLocaleTimeString()
      }));
    }
  });
}

console.log('Сервер запущен на ws://localhost:3000');