import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3000';

const socket = io(SOCKET_URL, {
    autoConnect: false, // Don't connect automatically, wait for user login
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
});

export const connectSocket = (userId) => {
    if (!socket.connected) {
        socket.connect();
        if (userId) {
            socket.emit('join_user_room', userId);
        }
    }
};

export const disconnectSocket = () => {
    if (socket.connected) {
        socket.disconnect();
    }
};

export const onSocketEvent = (event, callback) => {
    socket.on(event, callback);
};

export const offSocketEvent = (event, callback) => {
    socket.off(event, callback);
};

export default socket;
