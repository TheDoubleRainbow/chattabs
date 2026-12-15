'use strict';

const { createServer } = require('node:http');
const express = require('express');
const { Server } = require('socket.io');

const app = express();
const server = createServer(app);
const io = new Server(server, { maxHttpBufferSize: 16384 });
const tabs = [{ name: 'Home', messages: [], tabId: 0 }];

app.use(express.static(__dirname + '/public'));

io.on('connection', socket => {
  socket.emit('tabs', tabs);

  socket.on('message', data => {
    if (!data || !Number.isInteger(data.currentTab)) return;
    const tab = tabs[data.currentTab];
    if (!tab || typeof data.name !== 'string' || typeof data.message !== 'string') return;
    if (!data.message.trim() || data.message.length > 2000 || data.name.length > 80) return;

    tab.messages.push({ name: data.name, message: data.message });
    if (tab.messages.length > 200) tab.messages.shift();
    io.emit('newMessages', { data: tab.messages, currentTab: tab.tabId });
  });

  socket.on('newTab', data => {
    if (!data || typeof data.tabName !== 'string' || tabs.length >= 100) return;
    const name = data.tabName.trim();
    if (!name || name.length >= 16 || tabs.some(tab => tab.name === name)) return;
    tabs.push({ name, messages: [], tabId: tabs.length });
    io.emit('tabs', tabs);
  });
});

server.listen(process.env.PORT || 1348);
