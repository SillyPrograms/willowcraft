/**
 * Import function triggers from their respective submodules:
 *
 * const {onCall} = require("firebase-functions/v2/https");
 * const {onDocumentWritten} = require("firebase-functions/v2/firestore");
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

const {setGlobalOptions} = require("firebase-functions");
const {onRequest} = require("firebase-functions/https");
const logger = require("firebase-functions/logger");

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 10 });

// Create and deploy your first functions
// https://firebase.google.com/docs/functions/get-started


const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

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

app.get('/', (req, res) => {
	res.send('Willowcraft backend running on Firebase Functions');
});

exports.api = onRequest(app);
