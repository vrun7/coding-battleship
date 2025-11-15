import mongoose from 'mongoose';

const matchSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
  players: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    username: String,
    rating: Number,
    isWinner: Boolean
  }],
  challenge: String,
  duration: Number,
  winner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  completedAt: { type: Date, default: Date.now }
});

export default mongoose.model('Match', matchSchema);