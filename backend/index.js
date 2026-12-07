const express = require("express");
const path = require("path");
const app = express();
const http = require("http").createServer(app);
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

app.use(express.static(path.join(__dirname, "../public")));

// Correctly setup Socket.io with the exact port your frontend uses
const io = require('socket.io')(http, {
    cors: {
        origin: [process.env.CLIENT_URL 
            ? process.env.CLIENT_URL
            : "http://127.0.0.1:5500", "http://localhost:5500", "http://127.0.0.1:8000", "http://localhost:8000"
        ],
        methods: ["GET", "POST"],
        credentials: true
    }
});

const parsedPort = Number(process.env.PORT);
const PORT = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort < 65536
  ? parsedPort
  : 8000;

const users = {};

http.listen(PORT, () => console.log(`Backend server listening on port ${PORT}`));

io.on("connection", (socket) => {
    // console.log('A user connected via socket:', socket.id);

    socket.on('new-user-joined', name => {
        // console.log("New User:", name);
        users[socket.id] = name;
        socket.broadcast.emit('user-joined', name);
    });

    socket.on('send', message => {
        // console.log("Message received from:", users[socket.id]);
        // console.log("Message:", message);

        socket.broadcast.emit('receive', { message: message, name: users[socket.id] });
    });

    socket.on('disconnect', () => {
        const userName = users[socket.id];
        if (userName) {
            // console.log("User disconnected:", userName);
            socket.broadcast.emit('left', userName);
            delete users[socket.id];
        }
    });

    socket.on('typing', () => {
        socket.broadcast.emit('typing', { name: users[socket.id] });
    });
});