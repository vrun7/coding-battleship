import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import axiosInstance from '../api/axios';
import { SOCKET_URL } from '../config/constants';
import io from 'socket.io-client';
import CodeEditor from '../components/CodeEditor';
import ChatBox from '../components/ChatBox';
import { Clock, Play, Users, MessageSquare, Code, Trophy, Copy, Check } from 'lucide-react';

function Battle() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState([]);
  const [challenge, setChallenge] = useState(null);
  const [code, setCode] = useState('');
  const [timeLeft, setTimeLeft] = useState(600);
  const [battleStatus, setBattleStatus] = useState('waiting');
  const [result, setResult] = useState(null);
  const [winner, setWinner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [showChat, setShowChat] = useState(true);
  const [copied, setCopied] = useState(false);
  const socketRef = useRef(null);
  const isHost = room?.host?._id === user.id || room?.host === user.id;


  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const response = await axiosInstance.get(`/api/room/${roomCode}`);
        setRoom(response.data);
        setPlayers(response.data.players);
        setChallenge(response.data.challenge);
        setCode(response.data.challenge?.starterCode || '// Write your solution here');
        setMessages(response.data.messages || []);
      } catch (err) {
        console.error(err);
        navigate('/lobby');
      }
    };

    fetchRoom();

    // Connect to Socket.IO using SOCKET_URL from config
    socketRef.current = io(SOCKET_URL, {
      transports: ['websocket', 'polling']
    });

    socketRef.current.emit('joinRoom', { roomCode, userId: user.id });

    socketRef.current.on('roomUpdate', (data) => {
      setPlayers(data.players);
      setBattleStatus(data.status);
    });

    socketRef.current.on('battleStarted', (data) => {
      setChallenge(data.challenge);
      setBattleStatus('active');
      setTimeLeft(data.duration / 1000);
      setCode(data.challenge.starterCode || '// Write your solution here');
    });

    socketRef.current.on('submissionResult', (data) => {
      if (data.userId === user.id) {
        setResult(data.result);
      }
    });

    socketRef.current.on('battleEnded', (data) => {
      setBattleStatus('finished');
      setWinner(data.winner);
    });

    socketRef.current.on('newMessage', (message) => {
      setMessages(prev => [...prev, message]);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [roomCode, user.id, navigate]);

  useEffect(() => {
    if (battleStatus === 'active' && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [battleStatus, timeLeft]);

  const startBattle = () => {
    socketRef.current.emit('startBattle', { roomCode });
  };

  const submitCode = () => {
    socketRef.current.emit('submitCode', {
      roomCode,
      userId: user.id,
      code
    });
  };

  const sendMessage = (text) => {
    socketRef.current.emit('chatMessage', {
      roomCode,
      userId: user.id,
      username: user.username,
      text
    });
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    if (timeLeft > 300) return 'text-green-400';
    if (timeLeft > 120) return 'text-yellow-400';
    return 'text-red-400';
  };

  if (!room) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading battle...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <div className="glass-card p-4 mb-4 animate-slide-up">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-bold text-white">Room: {roomCode}</h1>
                  <button
                    onClick={copyRoomCode}
                    className="p-2 hover:bg-white/10 rounded-lg transition"
                    title="Copy room code"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-white/60" />
                    )}
                  </button>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  {battleStatus === 'waiting' && (
                    <span className="text-yellow-400 flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      Waiting for players... ({players.length}/2)
                    </span>
                  )}
                  {battleStatus === 'active' && (
                    <span className={`flex items-center gap-1 font-mono font-bold ${getTimeColor()}`}>
                      <Clock className="w-4 h-4" />
                      {formatTime(timeLeft)}
                    </span>
                  )}
                  {battleStatus === 'finished' && (
                    <span className="text-green-400 flex items-center gap-1">
                      <Trophy className="w-4 h-4" />
                      Winner: {winner}
                    </span>
                  )}
                </div>
              </div>
            </div>
            

           <div className="flex gap-3">
  {battleStatus === 'waiting' && isHost && players.length === 2 && (
    <button
      onClick={startBattle}
      className="btn-primary flex items-center gap-2"
    >
      <Play className="w-4 h-4" />
      Start Battle
    </button>
  )}
              {battleStatus === 'active' && (
                <button
                  onClick={submitCode}
                  className="bg-green-500 hover:bg-green-600 text-white font-bold px-6 py-2 rounded-lg transition flex items-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  Submit Code
                </button>
              )}

              <button
                onClick={() => navigate('/lobby')}
                className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg transition"
              >
                Leave Room
              </button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-4">
          {/* Left Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            {/* Players */}
            <div className="glass-card p-4 animate-slide-up">
              <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Players ({players.length}/2)
              </h2>
              <div className="space-y-2">
                {players.map((player) => (
                  <div
                    key={player._id}
                    className={`p-3 rounded-lg transition ${
                      player._id === user.id 
                        ? 'bg-primary/30 border border-primary' 
                        : 'bg-white/5 border border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl">{player.avatar || '👤'}</span>
                      <div className="flex-1">
                        <p className="text-white font-medium text-sm">
                          {player.username}
                          {player._id === user.id && ' (You)'}
                          {player._id === room.host && ' 👑'}
                        </p>
                        <p className="text-xs text-indigo-200">⭐ {player.rating}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {players.length < 2 && (
                  <div className="p-3 rounded-lg bg-white/5 border border-dashed border-white/20 text-center">
                    <p className="text-white/50 text-sm">Waiting for opponent...</p>
                  </div>
                )}
              </div>
            </div>

            {/* Challenge Info */}
            {challenge && (
              <div className="glass-card p-4 animate-slide-up max-h-[calc(100vh-400px)] overflow-y-auto">
                <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                  <Code className="w-5 h-5" />
                  Challenge
                </h2>
                <div className={`inline-block px-2 py-1 rounded text-xs font-bold mb-3 ${
                  challenge.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
                  challenge.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {challenge.difficulty?.toUpperCase()}
                </div>
                <h3 className="text-lg text-white font-semibold mb-2">{challenge.title}</h3>
                <p className="text-indigo-200 text-sm mb-4">{challenge.description}</p>
                
                <div className="bg-black/30 rounded-lg p-3 mb-3">
                  <p className="text-white text-xs font-bold mb-2">Test Cases:</p>
                  {challenge.testCases?.slice(0, 2).map((test, idx) => (
                    <div key={idx} className="mb-2 text-xs">
                      <span className="text-indigo-300">Input: </span>
                      <span className="text-green-400 font-mono">{JSON.stringify(test.input)}</span>
                      <br />
                      <span className="text-indigo-300">Output: </span>
                      <span className="text-yellow-400 font-mono">{JSON.stringify(test.output)}</span>
                    </div>
                  ))}
                </div>

                {result && (
                  <div className={`p-3 rounded-lg animate-fade-in ${
                    result.passed 
                      ? 'bg-green-500/20 border border-green-500' 
                      : 'bg-red-500/20 border border-red-500'
                  }`}>
                    <p className="text-white font-bold flex items-center gap-2">
                      {result.passed ? '✅ All tests passed!' : '❌ Some tests failed'}
                    </p>
                    <p className="text-sm text-white/80 mt-1">
                      {result.passedTests}/{result.totalTests} tests passed
                    </p>
                    {result.error && (
                      <p className="text-xs text-red-300 mt-2 font-mono">{result.error}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Main Area - Code Editor */}
          <div className={`${showChat ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
            <div className="glass-card p-4 h-[calc(100vh-180px)] flex flex-col animate-slide-up">
              {battleStatus === 'waiting' ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl mb-4 animate-pulse-slow">⏳</div>
                    <h2 className="text-2xl text-white font-bold mb-2">Waiting for Battle to Start</h2>
                    <p className="text-indigo-200 mb-4">
                      {players.length < 2 
                        ? 'Waiting for opponent to join...' 
                        : 'Host can start the battle'}
                    </p>
                    {players.length < 2 && (
                      <div className="glass-card inline-block px-6 py-3">
                        <p className="text-white/80 text-sm mb-2">Share this room code:</p>
                        <p className="text-3xl font-mono font-bold text-primary">{roomCode}</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : battleStatus === 'finished' ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🏆</div>
                    <h2 className="text-3xl text-white font-bold mb-2">Battle Ended!</h2>
                    <p className="text-indigo-200 text-xl mb-6">Winner: {winner}</p>
                    <button
                      onClick={() => navigate('/lobby')}
                      className="btn-primary"
                    >
                      Back to Lobby
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center mb-3">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <Code className="w-5 h-5" />
                      Code Editor
                    </h2>
                    <button
                      onClick={() => setShowChat(!showChat)}
                      className="lg:hidden btn-secondary flex items-center gap-2 text-sm"
                    >
                      <MessageSquare className="w-4 h-4" />
                      {showChat ? 'Hide' : 'Show'} Chat
                    </button>
                  </div>
                  <div className="flex-1 min-h-0">
                    <CodeEditor code={code} setCode={setCode} />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Sidebar - Chat */}
          {showChat && (
            <div className="lg:col-span-1">
              <div className="glass-card p-4 h-[calc(100vh-180px)] flex flex-col animate-slide-up">
                <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Chat
                </h2>
                <div className="flex-1 min-h-0">
                  <ChatBox 
                    messages={messages} 
                    onSendMessage={sendMessage}
                    currentUser={user.id}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Battle;