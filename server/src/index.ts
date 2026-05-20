import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import authRoutes from './routes/auth.routes';
import taskRoutes from './routes/task.routes';
import { initSocket } from './socket';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend local development
app.use(cors({
  origin: '*', // Allow all origins for dev simplicity, restrict in production
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date() });
});

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io
initSocket(server);

// Boot server
server.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`🚀 AetherTask backend running on port ${PORT}`);
  console.log(`⚡ Live WebSockets configured on standard channel`);
  console.log(`===============================================`);
});
