
const { io } = require('socket.io-client');

const API_URL = 'http://localhost:3000';

const token = process.env.ACCESS_TOKEN;

if (!token) {
  console.error('Missing ACCESS_TOKEN environment variable.');
  process.exit(1);
}

const socket = io(`${API_URL}/notifications`, {
  auth: { token },
  transports: ['websocket'],
});

socket.on('connect', () => {
  console.log('Connected successfully!');
  console.log('Socket ID:', socket.id);
});

socket.on('notification', (notification) => {
  console.log('Real-time notification received:');
  console.log(notification);
});

socket.on('connect_error', (error) => {
  console.error('Connection failed:', error.message);
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});

process.on('SIGINT', () => {
  socket.disconnect();
  process.exit(0);
});
