const express = require("express");
const path = require("path");
const app = express();
const http = require("http").createServer(app);

app.use(express.static(path.join(__dirname, "../public")));

// Correctly setup Socket.io with the exact port your frontend uses
const io = require('socket.io')(http, {
    cors: {
        // Added port 5500 since Live Server runs on it
        origin: ["http://127.0.0.1:5500", "http://localhost:5500", "http://127.0.0.1:8080", "http://localhost:8080"],
        methods: ["GET", "POST"],
        credentials: true
    }
});

const PORT = 5000;
const users = {};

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

// Start the server on port 5000
// http.listen(PORT, () => {
//     console.log(`Server is running on port ${PORT}`);
// });