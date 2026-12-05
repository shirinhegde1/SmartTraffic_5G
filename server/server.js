const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const { runSimulation } = require('./simulation/engine');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Socket.IO Setup
const io = new Server(server, {
  cors: {
    origin: '*', // We will restrict this in production
    methods: ['GET', 'POST', 'PUT']
  }
});

// Attach socket to global app for use in routes/simulation
app.set('io', io);

io.on('connection', (socket) => {
  console.log(`🟢 Socket connected: ${socket.id}`);
  
  // Join the simulation room automatically
  socket.join('simulation-room');

  socket.on('disconnect', () => {
    console.log(`🔴 Socket disconnected: ${socket.id}`);
  });
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/signals', require('./routes/signalRoutes'));
app.use('/api/emergencies', require('./routes/emergencyRoutes'));
app.use('/api/simulation', require('./routes/simulationRoutes'));

// Basic Health Check Route
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'SmartFlow 5G Server is running.', mode: 'Phase 1 Init' });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  // Start the core 5G physics engine
  runSimulation(io);
});
