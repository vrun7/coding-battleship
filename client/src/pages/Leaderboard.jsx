import { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import axiosInstance from '../api/axios';
import { Trophy, TrendingUp, Medal, Crown } from 'lucide-react';

function Leaderboard() {
  const [topPlayers, setTopPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRank, setUserRank] = useState(null);
  const { user } = useUser();

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await axiosInstance.get('/api/leaderboard/top?limit=50');
      setTopPlayers(response.data);

      const rankResponse = await axiosInstance.get(`/api/leaderboard/rank/${user.id}`);
      setUserRank(rankResponse.data.rank);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    switch(rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-400" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Medal className="w-6 h-6 text-orange-400" />;
      default:
        return <span className="text-white/60 font-bold">#{rank}</span>;
    }
  };

  const getRankBadge = (rank) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-400 to-yellow-600';
    if (rank === 2) return 'bg-gradient-to-r from-gray-400 to-gray-600';
    if (rank === 3) return 'bg-gradient-to-r from-orange-400 to-orange-600';
    return 'bg-white/5';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/20 rounded-full mb-4">
            <Trophy className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-3">Leaderboard</h1>
          <p className="text-indigo-200 text-lg">Top coding warriors in the arena</p>
        </div>

        {userRank && (
          <div className="glass-card p-6 mb-6 animate-slide-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-3xl">{user.avatar || '👤'}</div>
                <div>
                  <p className="text-white font-bold text-lg">{user.username} (You)</p>
                  <p className="text-indigo-200 text-sm">Your current ranking</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-primary">#{userRank}</p>
                <p className="text-white/60 text-sm">⭐ {user.rating}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {topPlayers.slice(0, 3).map((player, index) => {
            const rank = index + 1;
            return (
              <div
                key={player._id}
                className={`glass-card p-6 text-center transform hover:scale-105 transition animate-slide-up ${
                  rank === 1 ? 'md:order-2 md:scale-110' : rank === 2 ? 'md:order-1' : 'md:order-3'
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="mb-4">
                  {getRankIcon(rank)}
                </div>
                <div className="text-4xl mb-3">{player.avatar || '👤'}</div>
                <h3 className="text-white font-bold text-lg mb-1">{player.username}</h3>
                <p className="text-primary font-bold text-2xl mb-2">⭐ {player.rating}</p>
                <div className="flex justify-center gap-4 text-sm">
                  <span className="text-green-400">{player.wins}W</span>
                  <span className="text-red-400">{player.losses}L</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="glass-card p-6 animate-slide-up">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-6 h-6" />
            All Players
          </h2>
          <div className="space-y-2">
            {topPlayers.map((player, index) => {
              const rank = index + 1;
              const isCurrentUser = player._id === user.id;
              
              return (
                <div
                  key={player._id}
                  className={`p-4 rounded-lg transition hover:bg-white/10 ${
                    getRankBadge(rank)
                  } ${isCurrentUser ? 'ring-2 ring-primary' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 text-center">
                      {rank <= 3 ? getRankIcon(rank) : <span className="text-white/60">#{rank}</span>}
                    </div>
                    <div className="text-2xl">{player.avatar || '👤'}</div>
                    <div className="flex-1">
                      <p className="text-white font-bold">
                        {player.username}
                        {isCurrentUser && ' (You)'}
                      </p>
                      <div className="flex gap-3 text-sm">
                        <span className="text-green-400">{player.wins} wins</span>
                        <span className="text-red-400">{player.losses} losses</span>
                        <span className="text-white/60">{player.totalMatches} total</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-primary font-bold text-xl">⭐ {player.rating}</p>
                      <p className="text-white/60 text-xs">
                        {player.totalMatches > 0 
                          ? `${Math.round((player.wins / player.totalMatches) * 100)}% WR`
                          : '0% WR'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Leaderboard;