import express from 'express';
import User from '../models/User.js';
import Match from '../models/Match.js';

const router = express.Router();

// Get top players
router.get('/top', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    const topPlayers = await User.find()
      .select('username rating wins losses totalMatches avatar')
      .sort({ rating: -1 })
      .limit(limit);

    res.json(topPlayers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user rank
router.get('/rank/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    
    const rank = await User.countDocuments({ rating: { $gt: user.rating } }) + 1;

    res.json({ rank, rating: user.rating });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;