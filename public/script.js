
// const socket = io("http://localhost:5000"); //connects to server
const BACKEND = window.location.port === "8000"
    ? window.location.origin          // served by Express
    : "http://localhost:8000";        // Live Server case

const socket = io("http://localhost:8000", { withCredentials: true });
// const socket = io();
const form = document.getElementById('send-container');
const messageInput = document.getElementById('msginp');
const messageContainer = document.getElementById("chat-container");
// const message = document.getElementByClassName('message');

var audio = new Audio('ting.mp3');

const append = (message, position) => {
    const messageElement = document.createElement('div');
    messageElement.innerHTML = message;
    messageElement.classList.add('message');
    messageElement.classList.add(position);
    messageElement.innerHTML += `<div class="time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>`;
    messageContainer.append(messageElement);
    if (position == 'left' || position == 'center') {
        audio.play();
    }
}

const name = prompt("Enter your name to join");
// if (name == null) { // user clicked cancel
// alert("You must enter a name to join the chat!");
// }
socket.emit('new-user-joined', name);


let typingEl = null;
let typingHideTimer;

const showTyping = (name) => {
    if (!typingEl) {
        typingEl = document.createElement('div');
        typingEl.className = 'message left typing';
        messageContainer.appendChild(typingEl);
    }
    typingEl.textContent = `${name} is typing...`;

    // auto-hide 2s પછી
    clearTimeout(typingHideTimer);
    typingHideTimer = setTimeout(hideTyping, 2000);

    messageContainer.scrollTop = messageContainer.scrollHeight;
};

const hideTyping = () => {
    if (typingEl) {
        typingEl.remove();
        typingEl = null;
    }
    clearTimeout(typingHideTimer);
};

socket.on('typing', data => {
    if (data.name) showTyping(data.name);
});

socket.on('receive', data => {
    hideTyping();   // message આવે એટલે typing bubble કાઢી નાખો
    append(`<b>${data.name}:</b> ${data.message}`, 'left');
    audio.currentTime = 0;
    audio.play().catch(() => { });
});

socket.on('user-joined', name => {
    if (name) append(`${name} joined the chat`, 'center');
});

socket.on('left', name => {
    append(`${name} left the chat...`, 'left');
});

let isTyping = false;
let typingStopTimer;

messageInput.addEventListener('input', () => {
    if (!messageInput.value.trim()) return;

    if (!isTyping) {
        socket.emit('typing');   // burst દીઠ એક જ વાર
        isTyping = true;
    }

    clearTimeout(typingStopTimer);
    typingStopTimer = setTimeout(() => { isTyping = false; }, 2000);
});

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = messageInput.value;
    append(`<b>You:</b> ${message}`, 'right');
    socket.emit('send', message);
    messageInput.value = '';
});

