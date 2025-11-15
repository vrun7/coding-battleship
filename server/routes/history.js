import express from 'express';
import jwt from 'jsonwebtoken';
import Match from '../models/Match.js';

const router = express.Router();

const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Get user match history
router.get('/my-matches', auth, async (req, res) => {
  try {
    const matches = await Match.find({
      'players.user': req.userId
    })
    .sort({ completedAt: -1 })
    .limit(20)
    .populate('winner', 'username');

    res.json(matches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;