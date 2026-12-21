import { io } from 'socket.io-client';

let socket = null;

export function getSocket() {
  if (!socket) {
    const token = localStorage.getItem('workshophub_token');
    const prodBackend = import.meta.env.PROD ? 'https://workshophub-api.onrender.com' : '';
    const socketUrl = import.meta.env.VITE_API_URL || prodBackend || '/';
    socket = io(socketUrl, {
      autoConnect: true,
      withCredentials: true,
      auth: token ? { token } : {}
    });
  }
  return socket;
}

export function reconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  return getSocket();
}
