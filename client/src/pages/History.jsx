import { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import axiosInstance from '../api/axios';
import { History as HistoryIcon, Trophy, X, Calendar, Clock } from 'lucide-react';

function History() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useUser();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axiosInstance.get('/api/history/my-matches');
      setMatches(response.data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDuration = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = ((ms % 60000) / 1000).toFixed(0);
    return `${minutes}:${seconds.padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/20 rounded-full mb-4">
            <HistoryIcon className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-3">Match History</h1>
          <p className="text-indigo-200 text-lg">Your recent coding battles</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="glass-card p-6 text-center animate-slide-up">
            <p className="text-white/60 text-sm mb-2">Total Matches</p>
            <p className="text-white font-bold text-3xl">{user.totalMatches || 0}</p>
          </div>
          <div className="glass-card p-6 text-center animate-slide-up" style={{animationDelay: '0.1s'}}>
            <p className="text-white/60 text-sm mb-2">Wins</p>
            <p className="text-green-400 font-bold text-3xl">{user.wins || 0}</p>
          </div>
          <div className="glass-card p-6 text-center animate-slide-up" style={{animationDelay: '0.2s'}}>
            <p className="text-white/60 text-sm mb-2">Win Rate</p>
            <p className="text-white font-bold text-3xl">
              {user.totalMatches > 0 
                ? Math.round((user.wins / user.totalMatches) * 100) 
                : 0}%
            </p>
          </div>
        </div>

        <div className="glass-card p-6 animate-slide-up">
          <h2 className="text-2xl font-bold text-white mb-4">Recent Matches</h2>
          
          {matches.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎮</div>
              <p className="text-white/60 text-lg">No matches yet</p>
              <p className="text-white/40 text-sm">Start your first battle to see history here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {matches.map((match) => {
                const userPlayer = match.players.find(p => p.user === user.id);
                const isWinner = userPlayer?.isWinner;
                const opponent = match.players.find(p => p.user !== user.id);

                return (
                  <div
                    key={match._id}
                    className={`p-4 rounded-lg transition hover:bg-white/10 ${
                      isWinner 
                        ? 'bg-green-500/10 border border-green-500/30' 
                        : 'bg-red-500/10 border border-red-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          isWinner ? 'bg-green-500/20' : 'bg-red-500/20'
                        }`}>
                          {isWinner ? (
                            <Trophy className="w-6 h-6 text-green-400" />
                          ) : (
                            <X className="w-6 h-6 text-red-400" />
                          )}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`font-bold ${isWinner ? 'text-green-400' : 'text-red-400'}`}>
                              {isWinner ? 'VICTORY' : 'DEFEAT'}
                            </span>
                            <span className="text-white/40">vs</span>
                            <span className="text-white font-medium">
                              {opponent?.username || 'Unknown'}
                            </span>
                          </div>
                          
                          <div className="flex gap-4 text-sm text-white/60">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {formatDate(match.completedAt)}
                            </span>
                           {match.duration && (
  <span className="flex items-center gap-1">
    <Clock className="w-3 h-3" />
    {formatDuration(match.duration)}
  </span>
)}

<span className="text-indigo-300">
  {match.challenge?.title || "Unknown Challenge"}
</span>



                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-white/60 text-xs">Rating Change</p>
                          <p className={`font-bold ${isWinner ? 'text-green-400' : 'text-red-400'}`}>
                            {isWinner ? '+25' : '-15'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default History;