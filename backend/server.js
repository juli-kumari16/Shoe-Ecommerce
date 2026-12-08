import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '..', 'dist');
const distIndexPath = path.join(distPath, 'index.html');

// Load environment variables from backend/.env and optional root .env without overriding host env vars
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = Number(process.env.PORT) || 5001;
const HOST = process.env.HOST || '0.0.0.0';

app.set('trust proxy', 1);

// Initialize Real-time WebSockets
initSocket(server);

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

// Backend Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    frontendReady: fs.existsSync(distIndexPath),
    message: 'SoleVibe E-Commerce Backend & Frontend server is running smoothly! 🚀',
    endpoints: {
      auth: ['/api/signup', '/api/login', '/api/users'],
      products: ['/api/products', '/api/products/:id'],
      categories: ['/api/categories'],
      orders: ['/api/orders', '/api/orders/:id/accept', '/api/orders/:id/deliver'],
      chats: ['/api/chats']
    }
  });
});

// Return JSON 404 for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`
  });
});

// Serve built React frontend assets from dist/
app.use(express.static(distPath));

// SPA fallback for client-side routes (/, /orders, /admin, etc.)
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }
  if (req.path.startsWith('/socket.io')) {
    return next();
  }
  if (fs.existsSync(distIndexPath)) {
    return res.sendFile(distIndexPath);
  }
  return res.status(503).json({
    status: 'backend-only',
    message: 'Frontend build (dist/index.html) not found. Run "npm run build" in project root.'
  });
});

// Start HTTP & WebSocket Server
server.listen(PORT, HOST, () => {
  const frontendReady = fs.existsSync(distIndexPath);
  console.log(`🚀 SoleVibe Server & WebSocket running on: http://${HOST}:${PORT}`);
  console.log(
    `📦 Frontend build: ${frontendReady ? `Serving from ${distPath}` : 'Not found (run "npm run build")'}`
  );
});
