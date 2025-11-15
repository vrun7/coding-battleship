import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from "path";

import connectDB from './connectDB.js';
import authRoutes from './routes/auth.js';
import roomRoutes from './routes/room.js';
import leaderboardRoutes from './routes/leaderboard.js';
import historyRoutes from './routes/history.js';
import battleSocket from './sockets/battle.js';

const app = express();
const server = createServer(app);

// ✅ ALLOWED ORIGINS FOR FRONTEND
const allowedOrigins = [
  process.env.CLIENT_ORIGIN,       // Your deployed frontend (Netlify/Vercel/Render)
  "https://coding-battleship.vercel.app",         // Local development
];

// ✅ CORS MIDDLEWARE
app.use((req, res, next) => {
  const origin = req.headers.origin;

  // allow devtunnels automatically
  if (
    allowedOrigins.includes(origin) ||
    (origin && origin.endsWith(".devtunnels.ms"))
  ) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }

  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

// ✅ JSON Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ✅ CONNECT DATABASE
connectDB();

// ✅ ROUTES
app.use('/api/auth', authRoutes);
app.use('/api/room', roomRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/history', historyRoutes);

// ✅ SOCKET.IO (Uses same CORS)
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true
  }
});
battleSocket(io);

// ✅ HEALTH CHECK
app.get('/api', (req, res) => {
  res.json({ message: '⚔️ CodeClash API Running' });
});

// ✅ SERVE FRONTEND IN PRODUCTION
const __dirname = path.resolve();
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../client/dist")));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(__dirname, "../client/dist/index.html"));
  });
}

// ✅ ERROR HANDLER
app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err);
  res.status(500).json({ error: 'Server Error' });
});

// ✅ START SERVER
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
