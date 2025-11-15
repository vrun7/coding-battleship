import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
  code: { type: String, required: true },
  language: { type: String, default: 'javascript' },
  passed: { type: Boolean, default: false },
  passedTests: { type: Number, default: 0 },
  totalTests: { type: Number, default: 0 },
  executionTime: { type: Number, default: 0 },
  submittedAt: { type: Date, default: Date.now }
});

export default mongoose.model('Submission', submissionSchema);