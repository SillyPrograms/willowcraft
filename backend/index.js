import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const app = express();
app.use(cors());
app.use(express.json());

const users = {};
const JWT_SECRET = 'willowcraft_secret'; // Replace with env var in production

app.post('/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Missing fields' });
  if (users[username]) return res.status(409).json({ error: 'User exists' });
  users[username] = { password: bcrypt.hashSync(password, 10), currency: 100, isAdmin: false };
  res.json({ success: true });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = users[username];
  if (!user || !bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ username, isAdmin: user.isAdmin }, JWT_SECRET, { expiresIn: '2h' });
  res.json({ token, currency: user.currency, isAdmin: user.isAdmin });
});

app.post('/currency', (req, res) => {
  const { username, amount } = req.body;
  if (!users[username]) return res.status(404).json({ error: 'User not found' });
  users[username].currency += amount;
  res.json({ currency: users[username].currency });
});

app.post('/admin/setAdmin', (req, res) => {
  const { username, admin } = req.body;
  if (!users[username]) return res.status(404).json({ error: 'User not found' });
  users[username].isAdmin = !!admin;
  res.json({ isAdmin: users[username].isAdmin });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

let clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  broadcast(JSON.stringify({ type: 'player-join', message: 'A new player has joined.' }));

  ws.on('message', (message) => {
    // Broadcast received message to all clients
    broadcast(message);
  });

  ws.on('close', () => {
    clients.delete(ws);
    broadcast(JSON.stringify({ type: 'player-leave', message: 'A player has left.' }));
  });

  ws.send(JSON.stringify({ type: 'welcome', message: 'Welcome to Willowcraft!' }));
});

function broadcast(data) {
  for (const client of clients) {
    if (client.readyState === client.OPEN) {
      client.send(data);
    }
  }
}

app.get('/', (req, res) => {
  res.send('Willowcraft backend running');
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Backend listening on port ${PORT}`);
});
