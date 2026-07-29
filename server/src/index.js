import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

app.use(cors());
app.use(express.json());

// Serve static files from client/dist
const clientDistPath = join(__dirname, '../../client/dist');
if (existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
} else {
  console.log('⚠️  Client dist not found. Run "npm run build" first.');
}

// In-memory storage
const users = new Map();
const gameRooms = new Map();
const gameHistory = new Map();

// Seed demo data
const demoUsers = [
  { id: 'user-1', username: 'player_one', email: 'player1@ludu.com', avatar: '🎮', rating: 1450, gamesPlayed: 42, wins: 28, createdAt: new Date().toISOString() },
  { id: 'user-2', username: 'ludo_master', email: 'master@ludu.com', avatar: '👑', rating: 1680, gamesPlayed: 89, wins: 65, createdAt: new Date().toISOString() },
  { id: 'user-3', username: 'dice_roller', email: 'dice@ludu.com', avatar: '🎲', rating: 1320, gamesPlayed: 31, wins: 18, createdAt: new Date().toISOString() },
  { id: 'user-4', username: 'board_king', email: 'king@ludu.com', avatar: '♟️', rating: 1550, gamesPlayed: 67, wins: 45, createdAt: new Date().toISOString() },
];

demoUsers.forEach(u => users.set(u.id, u));

// Auth Routes
app.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;
  const id = uuidv4();
  const user = {
    id,
    username,
    email,
    avatar: ['🎮', '👑', '🎲', '♟️', '🏆', '⭐'][Math.floor(Math.random() * 6)],
    rating: 1200,
    gamesPlayed: 0,
    wins: 0,
    createdAt: new Date().toISOString()
  };
  users.set(id, user);
  res.json({ user, token: `token-${id}` });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = Array.from(users.values()).find(u => u.email === email);
  if (user) {
    res.json({ user, token: `token-${user.id}` });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Users CRUD
app.get('/api/users', (req, res) => {
  res.json(Array.from(users.values()));
});

app.get('/api/users/:id', (req, res) => {
  const user = users.get(req.params.id);
  if (user) res.json(user);
  else res.status(404).json({ error: 'User not found' });
});

app.put('/api/users/:id', (req, res) => {
  const user = users.get(req.params.id);
  if (user) {
    const updated = { ...user, ...req.body, id: user.id };
    users.set(req.params.id, updated);
    res.json(updated);
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

// Game Rooms CRUD
app.get('/api/rooms', (req, res) => {
  res.json(Array.from(gameRooms.values()));
});

app.post('/api/rooms', (req, res) => {
  const room = {
    id: uuidv4(),
    name: req.body.name || 'New Game Room',
    host: req.body.host,
    mode: req.body.mode || 'local',
    maxPlayers: req.body.maxPlayers || 4,
    players: [],
    status: 'waiting',
    createdAt: new Date().toISOString(),
    settings: {
      diceAnimation: true,
      soundEffects: true,
      timer: 30,
      ...req.body.settings
    }
  };
  gameRooms.set(room.id, room);
  res.json(room);
});

app.get('/api/rooms/:id', (req, res) => {
  const room = gameRooms.get(req.params.id);
  if (room) res.json(room);
  else res.status(404).json({ error: 'Room not found' });
});

app.put('/api/rooms/:id', (req, res) => {
  const room = gameRooms.get(req.params.id);
  if (room) {
    const updated = { ...room, ...req.body, id: room.id };
    gameRooms.set(req.params.id, updated);
    res.json(updated);
  } else {
    res.status(404).json({ error: 'Room not found' });
  }
});

app.delete('/api/rooms/:id', (req, res) => {
  gameRooms.delete(req.params.id);
  res.json({ success: true });
});

// Game History
app.get('/api/history', (req, res) => {
  res.json(Array.from(gameHistory.values()));
});

app.post('/api/history', (req, res) => {
  const record = {
    id: uuidv4(),
    ...req.body,
    playedAt: new Date().toISOString()
  };
  gameHistory.set(record.id, record);
  res.json(record);
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// WebSocket for real-time game
const clients = new Map();

wss.on('connection', (ws) => {
  const clientId = uuidv4();
  clients.set(clientId, { ws, roomId: null, userId: null });

  ws.send(JSON.stringify({ type: 'connected', clientId }));

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data);
      handleWebSocketMessage(clientId, message);
    } catch (e) {
      console.error('Invalid message:', e);
    }
  });

  ws.on('close', () => {
    const client = clients.get(clientId);
    if (client && client.roomId) {
      broadcastToRoom(client.roomId, {
        type: 'player_disconnected',
        clientId,
        userId: client.userId
      }, clientId);
    }
    clients.delete(clientId);
  });
});

function handleWebSocketMessage(clientId, message) {
  const client = clients.get(clientId);
  if (!client) return;

  switch (message.type) {
    case 'join_room':
      client.roomId = message.roomId;
      client.userId = message.userId;
      broadcastToRoom(message.roomId, {
        type: 'player_joined',
        clientId,
        userId: message.userId,
        username: message.username
      });
      break;

    case 'game_action':
      broadcastToRoom(client.roomId, {
        type: 'game_action',
        clientId,
        action: message.action,
        data: message.data
      }, clientId);
      break;

    case 'dice_roll':
      broadcastToRoom(client.roomId, {
        type: 'dice_roll',
        clientId,
        value: message.value,
        player: message.player
      }, clientId);
      break;

    case 'piece_move':
      broadcastToRoom(client.roomId, {
        type: 'piece_move',
        clientId,
        pieceId: message.pieceId,
        position: message.position,
        player: message.player
      }, clientId);
      break;

    case 'chat_message':
      broadcastToRoom(client.roomId, {
        type: 'chat_message',
        clientId,
        userId: client.userId,
        username: message.username,
        text: message.text,
        timestamp: new Date().toISOString()
      });
      break;

    case 'webrtc_signal':
      // Forward WebRTC signaling for voice/video
      const targetClient = clients.get(message.targetClientId);
      if (targetClient && targetClient.ws.readyState === 1) {
        targetClient.ws.send(JSON.stringify({
          type: 'webrtc_signal',
          clientId,
          signal: message.signal
        }));
      }
      break;

    case 'voice_state':
      broadcastToRoom(client.roomId, {
        type: 'voice_state',
        clientId,
        userId: client.userId,
        username: message.username,
        isMuted: message.isMuted,
        isSpeaking: message.isSpeaking
      }, clientId);
      break;

    case 'game_state':
      broadcastToRoom(client.roomId, {
        type: 'game_state',
        clientId,
        state: message.state
      }, clientId);
      break;
  }
}

function broadcastToRoom(roomId, message, excludeClientId = null) {
  clients.forEach((client, id) => {
    if (client.roomId === roomId && id !== excludeClientId && client.ws.readyState === 1) {
      client.ws.send(JSON.stringify(message));
    }
  });
}

// Serve React app - must be after API routes
app.get('*', (req, res) => {
  if (existsSync(join(clientDistPath, 'index.html'))) {
    res.sendFile(join(clientDistPath, 'index.html'));
  } else {
    res.status(200).send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Virtual Ludu Game</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: system-ui; background: #1e1b4b; color: white; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
            .container { text-align: center; padding: 2rem; }
            h1 { font-size: 2rem; margin-bottom: 1rem; }
            p { color: rgba(255,255,255,0.7); }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>🎯 Virtual Ludu Game</h1>
            <p>Server is running. Please build the frontend first.</p>
            <p>Run: npm run build</p>
          </div>
        </body>
      </html>
    `);
  }
});

const PORT = process.env.PORT || 10000;
server.listen(PORT, () => {
  console.log(`🎮 Virtual Ludu Server running on port ${PORT}`);
  console.log(`📁 Serving static files from: ${clientDistPath}`);
});
