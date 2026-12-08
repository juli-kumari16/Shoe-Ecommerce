import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { initSocket } from './socket.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { db } from './data/db.js';

// Load environment variables
dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5001;

// Initialize Real-time WebSockets
const io = initSocket(server);

// Middlewares
app.use(cors());
app.use(express.json());

// Request logger for debugging
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// API Routes
app.use('/api', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);

// Chat Sessions Endpoint
app.get('/api/chats', (req, res) => {
  const chats = db.getChats();
  res.json({ success: true, count: chats.length, chats });
});

// Health Check Root
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'SoleVibe E-Commerce Backend is running smoothly! 🚀',
    endpoints: {
      auth: ['/api/signup', '/api/login', '/api/users'],
      products: ['/api/products', '/api/products/:id'],
      categories: ['/api/categories'],
      orders: ['/api/orders', '/api/orders/:id/accept', '/api/orders/:id/deliver']
    }
  });
});

// Start HTTP & WebSocket Server
server.listen(PORT, () => {
  console.log(`🚀 SoleVibe Backend & WebSocket running on: http://localhost:${PORT}`);
});
