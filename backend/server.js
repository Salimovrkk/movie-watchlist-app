const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Обслуживаем статические файлы
app.use(express.static('public'));

// Храним подключенных пользователей
let users = [];

io.on('connection', (socket) => {
    console.log('Новое подключение:', socket.id);

    // Обработка входа пользователя
    socket.on('join', (username) => {
        users.push({ id: socket.id, username });
        socket.username = username;
        
        // Уведомляем всех о новом пользователе
        io.emit('user_joined', username);
        io.emit('users_update', users.map(u => u.username));
        
        console.log(`${username} присоединился к чату`);
    });

    // Обработка сообщений
    socket.on('message', (data) => {
        io.emit('message', {
            username: socket.username,
            message: data,
            time: new Date().toLocaleTimeString()
        });
    });

    // Обработка отключения
    socket.on('disconnect', () => {
        if (socket.username) {
            users = users.filter(user => user.id !== socket.id);
            io.emit('user_left', socket.username);
            io.emit('users_update', users.map(u => u.username));
            console.log(`${socket.username} покинул чат`);
        }
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});