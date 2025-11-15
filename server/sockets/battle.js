import Room from '../models/Room.js';
import Submission from '../models/Submission.js';
import User from '../models/User.js';
import Match from '../models/Match.js';

export default (io) => {
  const rooms = new Map();

  io.on('connection', (socket) => {
    console.log('👤 User connected:', socket.id);

    // Join room
    socket.on('joinRoom', async ({ roomCode, userId }) => {
      try {
        socket.join(roomCode);
        
        if (!rooms.has(roomCode)) {
          rooms.set(roomCode, { players: new Map(), code: {} });
        }
        
        rooms.get(roomCode).players.set(userId, socket.id);

        const room = await Room.findOne({ roomCode })
          .populate('players', 'username rating avatar');
        
        io.to(roomCode).emit('roomUpdate', {
          players: room.players,
          status: room.status
        });

        console.log(`✅ User ${userId} joined room ${roomCode}`);
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Start battle
    socket.on('startBattle', async ({ roomCode }) => {
      try {
        const room = await Room.findOne({ roomCode });
        
        if (room.players.length < 2) {
          return socket.emit('error', { message: 'Need 2 players to start' });
        }

        room.status = 'active';
        room.startTime = new Date();
        await room.save();

        io.to(roomCode).emit('battleStarted', {
          challenge: room.challenge,
          startTime: room.startTime,
          duration: 600000 // 10 minutes
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Code sync (real-time)
    socket.on('codeUpdate', ({ roomCode, userId, code }) => {
      socket.to(roomCode).emit('opponentCodeUpdate', { userId, code });
    });

    // Chat message
    socket.on('chatMessage', async ({ roomCode, userId, username, text }) => {
      try {
        const room = await Room.findOne({ roomCode });
        
        room.messages.push({ user: userId, username, text });
        await room.save();

        io.to(roomCode).emit('newMessage', {
          user: userId,
          username,
          text,
          timestamp: new Date()
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Submit solution
    socket.on('submitCode', async ({ roomCode, userId, code }) => {
      try {
        const room = await Room.findOne({ roomCode });
        const startTime = Date.now();
        const result = evaluateCode(code, room.challenge.testCases);
        const executionTime = Date.now() - startTime;

        const submission = await Submission.create({
          user: userId,
          room: room._id,
          code,
          passed: result.passed,
          passedTests: result.passedTests,
          totalTests: result.totalTests,
          executionTime
        });

        io.to(roomCode).emit('submissionResult', {
          userId,
          result,
          executionTime,
          timestamp: new Date()
        });

        if (result.passed) {
          await endBattle(roomCode, userId, io);
        }
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    socket.on('disconnect', () => {
      console.log('👤 User disconnected:', socket.id);
    });
  });

  // Evaluate code
  function evaluateCode(code, testCases) {
    let passedTests = 0;
    
    try {
      const userFunction = new Function(`return ${code}`)();
      
      for (const test of testCases) {
        const result = userFunction(...test.input);
        if (JSON.stringify(result) === JSON.stringify(test.output)) {
          passedTests++;
        }
      }

      return {
        passed: passedTests === testCases.length,
        passedTests,
        totalTests: testCases.length
      };
    } catch (error) {
      return {
        passed: false,
        passedTests: 0,
        totalTests: testCases.length,
        error: error.message
      };
    }
  }

  // End battle
  async function endBattle(roomCode, winnerId, io) {
    const room = await Room.findOne({ roomCode }).populate('players', 'username rating');
    room.status = 'finished';
    room.endTime = new Date();
    room.winner = winnerId;
    await room.save();

    // Update ratings
    const winner = await User.findById(winnerId);
    winner.wins += 1;
    winner.totalMatches += 1;
    winner.rating += 25;
    await winner.save();

    const loserId = room.players.find(p => p._id.toString() !== winnerId.toString())?._id;
    
    let loser = null;
    if (loserId) {
      loser = await User.findById(loserId);
      loser.losses += 1;
      loser.totalMatches += 1;
      loser.rating = Math.max(0, loser.rating - 15);
      await loser.save();
    }

    // Save match history
    await Match.create({
      room: room._id,
      players: room.players.map(p => ({
        user: p._id,
        username: p.username,
        rating: p.rating,
        isWinner: p._id.toString() === winnerId.toString()
      })),
      challenge: room.challenge.title,
      duration: room.endTime - room.startTime,
      winner: winnerId
    });

    io.to(roomCode).emit('battleEnded', {
      winner: winner.username,
      winnerId,
      winnerRating: winner.rating,
      loserRating: loser?.rating
    });
  }
};