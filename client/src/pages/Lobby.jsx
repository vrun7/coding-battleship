import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import axiosInstance from '../api/axios';
import { Plus, Users, TrendingUp, Zap, Target, Award } from 'lucide-react';

function Lobby() {
  const [roomCode, setRoomCode] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const navigate = useNavigate();

  const createRoom = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await axiosInstance.post('/api/room/create', { difficulty });
      navigate(`/battle/${response.data.roomCode}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  const joinRoom = async () => {
    if (!roomCode.trim()) {
      setError('Please enter a room code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await axiosInstance.post(`/api/room/join/${roomCode.toUpperCase()}`);
      navigate(`/battle/${roomCode.toUpperCase()}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to join room');
    } finally {
      setLoading(false);
    }
  };

  const winRate = user?.totalMatches > 0 
    ? Math.round((user.wins / user.totalMatches) * 100) 
    : 0;

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Header */}
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-5xl font-bold text-white mb-3">
            Welcome back, <span className="text-primary">{user?.username}</span>! 🎉
          </h1>
          <p className="text-indigo-200 text-lg">Ready to prove your coding skills?</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="glass-card p-6 text-center transform hover:scale-105 transition animate-slide-up">
            <div className="text-3xl mb-2">⭐</div>
            <p className="text-white/60 text-sm mb-1">Rating</p>
            <p className="text-white font-bold text-2xl">{user?.rating || 1200}</p>
          </div>

          <div className="glass-card p-6 text-center transform hover:scale-105 transition animate-slide-up" style={{animationDelay: '0.1s'}}>
            <div className="text-3xl mb-2">🏆</div>
            <p className="text-white/60 text-sm mb-1">Wins</p>
            <p className="text-green-400 font-bold text-2xl">{user?.wins || 0}</p>
          </div>

          <div className="glass-card p-6 text-center transform hover:scale-105 transition animate-slide-up" style={{animationDelay: '0.2s'}}>
            <div className="text-3xl mb-2">📊</div>
            <p className="text-white/60 text-sm mb-1">Win Rate</p>
            <p className="text-white font-bold text-2xl">{winRate}%</p>
          </div>

          <div className="glass-card p-6 text-center transform hover:scale-105 transition animate-slide-up" style={{animationDelay: '0.3s'}}>
            <div className="text-3xl mb-2">🎮</div>
            <p className="text-white/60 text-sm mb-1">Matches</p>
            <p className="text-white font-bold text-2xl">{user?.totalMatches || 0}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Actions */}
          <div className="lg:col-span-2 space-y-6">
            {/* Create Room */}
            <div className="glass-card p-6 animate-slide-up">
              <div className="flex items-center gap-3 mb-6">
                <Plus className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold text-white">Create New Battle</h2>
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-500 text-red-100 px-4 py-3 rounded-lg mb-4 text-sm">
                  {error}
                </div>
              )}

              {/* Difficulty Selection */}
              <div className="mb-6">
                <label className="block text-white mb-3 text-sm font-medium">
                  Select Difficulty
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => setDifficulty('easy')}
                    className={`p-4 rounded-lg border-2 transition ${
                      difficulty === 'easy'
                        ? 'border-green-500 bg-green-500/20 text-white'
                        : 'border-white/20 bg-white/5 text-white/60 hover:border-green-500/50'
                    }`}
                  >
                    <Zap className="w-6 h-6 mx-auto mb-2" />
                    <p className="font-bold">Easy</p>
                    <p className="text-xs opacity-60">Beginner</p>
                  </button>

                  <button
                    onClick={() => setDifficulty('medium')}
                    className={`p-4 rounded-lg border-2 transition ${
                      difficulty === 'medium'
                        ? 'border-yellow-500 bg-yellow-500/20 text-white'
                        : 'border-white/20 bg-white/5 text-white/60 hover:border-yellow-500/50'
                    }`}
                  >
                    <Target className="w-6 h-6 mx-auto mb-2" />
                    <p className="font-bold">Medium</p>
                    <p className="text-xs opacity-60">Intermediate</p>
                  </button>

                  <button
                    onClick={() => setDifficulty('hard')}
                    className={`p-4 rounded-lg border-2 transition ${
                      difficulty === 'hard'
                        ? 'border-red-500 bg-red-500/20 text-white'
                        : 'border-white/20 bg-white/5 text-white/60 hover:border-red-500/50'
                    }`}
                  >
                    <Award className="w-6 h-6 mx-auto mb-2" />
                    <p className="font-bold">Hard</p>
                    <p className="text-xs opacity-60">Expert</p>
                  </button>
                </div>
              </div>

              <button
                onClick={createRoom}
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    Create Battle Room
                  </>
                )}
              </button>

              {/* Join Room */}
              <div className="mt-6">
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/20"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-transparent text-indigo-200 font-medium">OR</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Enter 6-digit room code"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                    maxLength={6}
                    className="flex-1 input-field text-center text-lg font-mono tracking-widest"
                  />
                  <button
                    onClick={joinRoom}
                    disabled={loading || !roomCode}
                    className="btn-secondary flex items-center gap-2 disabled:opacity-50"
                  >
                    <Users className="w-5 h-5" />
                    Join
                  </button>
                </div>
              </div>
            </div>

            {/* How to Play */}
            <div className="glass-card p-6 animate-slide-up">
              <h2 className="text-2xl font-bold text-white mb-4">📖 How to Play</h2>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                    1
                  </div>
                  <div>
                    <h3 className="font-bold text-white mb-1">Create or Join</h3>
                    <p className="text-sm text-indigo-200">Start a new battle or join using a room code</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                    2
                  </div>
                  <div>
                    <h3 className="font-bold text-white mb-1">Code & Compete</h3>
                    <p className="text-sm text-indigo-200">Solve the challenge faster than your opponent</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                    3
                  </div>
                  <div>
                    <h3 className="font-bold text-white mb-1">Win & Rank Up</h3>
                    <p className="text-sm text-indigo-200">Increase your rating and climb the leaderboard</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Quick Stats */}
          <div className="space-y-6">
            <div className="glass-card p-6 animate-slide-up">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Your Progress
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-indigo-200">Current Rating</span>
                    <span className="text-white font-bold">{user?.rating || 1200}</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all"
                      style={{ width: `${Math.min((user?.rating || 1200) / 20, 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/20">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-indigo-200">Wins</span>
                    <span className="text-green-400 font-bold">{user?.wins || 0}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-indigo-200">Losses</span>
                    <span className="text-red-400 font-bold">{user?.losses || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-indigo-200">Total Matches</span>
                    <span className="text-white font-bold">{user?.totalMatches || 0}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="glass-card p-6 animate-slide-up">
              <h3 className="text-xl font-bold text-white mb-4">💡 Pro Tips</h3>
              <ul className="space-y-3 text-sm text-indigo-200">
                <li className="flex gap-2">
                  <span>✨</span>
                  <span>Test your code before submitting</span>
                </li>
                <li className="flex gap-2">
                  <span>⚡</span>
                  <span>Use the chat to communicate</span>
                </li>
                <li className="flex gap-2">
                  <span>🎯</span>
                  <span>Focus on passing all test cases</span>
                </li>
                <li className="flex gap-2">
                  <span>🏆</span>
                  <span>Win to increase your rating</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Lobby;