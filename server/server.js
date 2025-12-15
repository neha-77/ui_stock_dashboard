// server/server.js

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const stockRoutes = require('./routes/stockRoutes'); 
const { startPriceSimulation } = require('./services/socketService');

const app = express();
const server = http.createServer(app); 

// Configure Socket.IO to attach to the HTTP server
const io = socketIo(server, {
    cors: {
        origin: "http://localhost:5173", // Allow connection from your React app
        methods: ["GET", "POST"]
    }
});

const PORT = 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
// Note: We'll use a simple in-memory store for user subscriptions in the stockRoutes for this example.
app.use('/api', stockRoutes);

// Socket.IO Connection Handler
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Start the price simulation only once when the first user connects (or keep it always running)
    startPriceSimulation(io);

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Socket.IO listening on port ${PORT}`);
});