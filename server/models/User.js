import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  rating: { type: Number, default: 1200 },
  wins: { type: Number, default: 0 },
  losses: { type: Number, default: 0 },
  totalMatches: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  avatar: { type: String, default: '👤' },
  theme: { type: String, default: 'dark' }
});

export default mongoose.model('User', userSchema);