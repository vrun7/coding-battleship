import express from 'express';
import jwt from 'jsonwebtoken';
import Room from '../models/Room.js';
import { getLeetCodeChallenge } from "../utils/challanges.js";

const router = express.Router();

// Middleware
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Create room
router.post("/create", auth, async (req, res) => {
  try {
    const difficulty = (req.body.difficulty || "MEDIUM").toUpperCase();
    const challenge = await getLeetCodeChallenge(difficulty);

    const room = await Room.create({
      roomCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      host: req.userId,
      players: [req.userId],
      challenge
    });

    res.json(room);
  } catch (error) {
    console.error("\n🚨 ROOM CREATION ERROR:", error.message);
    res.status(500).json({ error: "Failed to create room" });
  }
});

// Join room
router.post('/join/:code', auth, async (req, res) => {
  try {
    const room = await Room.findOne({ roomCode: req.params.code });
    
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    if (room.status !== 'waiting') {
      return res.status(400).json({ error: 'Room already started' });
    }

    if (room.players.length >= 2) {
      return res.status(400).json({ error: 'Room is full' });
    }

    if (room.players.includes(req.userId)) {
      return res.status(400).json({ error: 'Already in room' });
    }

    room.players.push(req.userId);
    await room.save();

    res.json(room);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get room details
router.get('/:code', auth, async (req, res) => {
  try {
    const room = await Room.findOne({ roomCode: req.params.code })
      .populate('players', 'username rating avatar')
      .populate('host', 'username');
    
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    res.json(room);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;