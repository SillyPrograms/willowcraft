
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

// DevCommandBar component for admin commands
export function DevCommandBar() {
  const [command, setCommand] = useState('');
  const [result, setResult] = useState('');

  async function handleCommand() {
    const [cmd, ...args] = command.trim().split(' ');
    if (cmd === 'ban' && args[0]) {
      setResult('User ' + args[0] + ' banned (simulated).');
      // Future: call backend to ban user
    } else if (cmd === 'givecurrency' && args[0] && args[1]) {
      try {
        const res = await axios.post('http://localhost:4000/currency', { username: args[0], amount: Number(args[1]) });
        setResult('Gave ' + args[1] + ' currency to ' + args[0] + '. New balance: ' + res.data.currency);
      } catch (e) {
        setResult('Error: ' + (e.response?.data?.error || 'Failed to give currency'));
      }
    } else {
      setResult('Unknown command or missing arguments.');
    }
    setCommand('');
  }

  return (
    <div>
      <input
        type="text"
        value={command}
        onChange={e => setCommand(e.target.value)}
        placeholder="Type dev command (e.g. ban username, givecurrency username amount)"
        style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #dbeafe', fontSize: 15, marginBottom: 8 }}
        onKeyDown={e => { if (e.key === 'Enter') handleCommand(); }}
      />
      <button onClick={handleCommand} style={{ background: '#2563eb', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', fontWeight: 600, fontSize: 15 }}>
        Run
      </button>
      {result && <div style={{ marginTop: 8, color: '#2563eb' }}>{result}</div>}
    </div>
  );
}

export default function Home() {
  const [authMode, setAuthMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [currency, setCurrency] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');

  async function handleAuth() {
    setAuthError('');
    try {
      if (authMode === 'register') {
        await axios.post('http://localhost:4000/register', { username, password });
        setAuthMode('login');
        setUsername('');
        setPassword('');
  // Home component
        setAuthError('Registration successful! Please log in.');
      } else {
  const res = await axios.post('http://localhost:4000/login', { username, password });
  setCurrentUser(res.data.token ? username : null);
  setCurrency(res.data.currency || 0);
  setIsAdmin(res.data.isAdmin || false);
  setUsername('');
  setPassword('');
      }
    } catch (e) {
      setAuthError(e.response?.data?.error || 'Authentication failed');
    }
  }
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const wsRef = useRef(null);

  useEffect(() => {
    wsRef.current = new WebSocket('ws://localhost:4000');
    wsRef.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'welcome' || data.type === 'player-join' || data.type === 'player-leave') {
          setChatMessages(msgs => [...msgs, { system: true, text: data.message }]);
        } else if (typeof data === 'string') {
          setChatMessages(msgs => [...msgs, { system: false, text: data }]);
        }
      } catch {
        setChatMessages(msgs => [...msgs, { system: false, text: event.data }]);
      }
    };
    return () => {
      wsRef.current?.close();
    };
  }, []);

  function sendChat() {
    if (chatInput.trim() && wsRef.current?.readyState === 1) {
      wsRef.current.send(chatInput);
      setChatInput('');
    }
  }
  const [games, setGames] = useState([]);
  const [newGameName, setNewGameName] = useState('');
  const [selectedGame, setSelectedGame] = useState(null);
  const [avatarName, setAvatarName] = useState('Player');

  function handleCreateGame() {
    if (newGameName.trim()) {
      setGames([...games, { name: newGameName, id: Date.now(), objects: [] }]);
      setNewGameName('');
    }
  }

  function handleSelectGame(game) {
    setSelectedGame(game);
  }

  if (!currentUser) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: 'linear-gradient(120deg, #e0e7ff 0%, #f0f9ff 100%)',
        fontFamily: 'Segoe UI, Arial, sans-serif'
      }}>
        <div style={{ background: 'white', padding: 32, borderRadius: 16, boxShadow: '0 2px 16px #93c5fd22', minWidth: 320 }}>
          <h2 style={{ color: '#2563eb', marginBottom: 16 }}>{authMode === 'login' ? 'Login' : 'Register'} to Willowcraft</h2>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Username"
            style={{ width: '100%', marginBottom: 12, padding: '10px', borderRadius: 8, border: '1px solid #dbeafe', fontSize: 16 }}
          />
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password"
            style={{ width: '100%', marginBottom: 12, padding: '10px', borderRadius: 8, border: '1px solid #dbeafe', fontSize: 16 }}
          />
          <button onClick={handleAuth} style={{ width: '100%', background: 'linear-gradient(90deg, #2563eb 0%, #60a5fa 100%)', color: 'white', border: 'none', borderRadius: 8, padding: '10px', fontWeight: 600, fontSize: 16, marginBottom: 8 }}>
            {authMode === 'login' ? 'Login' : 'Register'}
          </button>
          <button onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')} style={{ width: '100%', background: 'none', color: '#2563eb', border: 'none', borderRadius: 8, padding: '10px', fontWeight: 600, fontSize: 16 }}>
            {authMode === 'login' ? 'Create an account' : 'Already have an account? Login'}
          </button>
          {authError && <div style={{ color: '#ef4444', marginTop: 8 }}>{authError}</div>}
        </div>
      </div>
    );
  }

  // Main UI after authentication
  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      {/* Show current user */}
      <div style={{ position: 'absolute', top: 16, right: 32, color: '#2563eb', fontWeight: 600, fontSize: 16, zIndex: 10 }}>
        Logged in as: {currentUser} | Currency: {currency}
        {isAdmin && (
          <span style={{ marginLeft: 16, color: '#ef4444', fontWeight: 700 }}>[Admin]</span>
        )}
      </div>
      {/* Explorer Panel */}
      <div style={{
        width: 240,
        background: 'linear-gradient(120deg, #f3f6fd 0%, #e0e7ff 100%)',
        borderRight: '1px solid #dbeafe',
        padding: 20,
        boxShadow: '2px 0 8px rgba(0,0,0,0.04)',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '0 16px 16px 0'
      }}>
        <h3 style={{ marginTop: 0, color: '#2563eb', letterSpacing: 1 }}>Explorer</h3>
        <div style={{ marginBottom: 24 }}>
          <strong style={{ color: '#334155' }}>Games</strong>
          <ul style={{ listStyle: 'none', paddingLeft: 0, marginTop: 8 }}>
            {games.map(game => (
              <li key={game.id}>
                <button onClick={() => handleSelectGame(game)} style={{
                  background: selectedGame?.id === game.id ? 'linear-gradient(90deg, #93c5fd 0%, #e0e7ff 100%)' : 'white',
                  border: selectedGame?.id === game.id ? '2px solid #2563eb' : '1px solid #dbeafe',
                  width: '100%',
                  textAlign: 'left',
                  padding: '8px 12px',
                  cursor: 'pointer',
                  borderRadius: 8,
                  marginBottom: 6,
                  fontWeight: 500,
                  color: '#2563eb',
                  boxShadow: selectedGame?.id === game.id ? '0 2px 8px #93c5fd55' : 'none'
                }}>
                  {game.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div style={{ marginTop: 'auto' }}>
          <strong style={{ color: '#334155' }}>Avatar</strong>
          <div style={{ marginTop: 8 }}>
            <input type="text" value={avatarName} onChange={e => setAvatarName(e.target.value)} style={{
              width: '100%',
              padding: '8px',
              borderRadius: 8,
              border: '1px solid #dbeafe',
              fontSize: 15,
              boxShadow: '0 1px 4px #93c5fd22'
            }} />
          </div>
        </div>
      </div>

      {/* Workspace Panel */}
      <div style={{
        flex: 1,
        background: 'linear-gradient(120deg, #e0e7ff 0%, #f0f9ff 100%)',
        padding: 48,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        boxShadow: '0 0 24px #93c5fd22',
        borderRadius: 16
      }}>
        <h1 style={{ marginTop: 0, color: '#2563eb', fontWeight: 700, fontSize: 36, letterSpacing: 2, textShadow: '0 2px 8px #93c5fd55' }}>Willowcraft Studio</h1>
        <p style={{ fontSize: 18, color: '#334155', marginBottom: 32 }}>A Roblox-like platform for creating and playing games with JavaScript scripting.</p>
        <div style={{ marginBottom: 32, display: 'flex', gap: 12 }}>
          <input
            type="text"
            value={newGameName}
            onChange={e => setNewGameName(e.target.value)}
            placeholder="New game name"
            style={{
              padding: '10px 16px',
              borderRadius: 8,
              border: '1px solid #dbeafe',
              fontSize: 16,
              boxShadow: '0 1px 4px #93c5fd22',
              minWidth: 220
            }}
          />
          <button onClick={handleCreateGame} style={{
            background: 'linear-gradient(90deg, #2563eb 0%, #60a5fa 100%)',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            padding: '10px 24px',
            fontWeight: 600,
            fontSize: 16,
            boxShadow: '0 2px 8px #93c5fd55',
            cursor: 'pointer',
            transition: 'background 0.2s'
          }}>
            Create Game
          </button>
        </div>
        {/* Multiplayer Chat UI */}
        <div style={{
          background: 'white',
          borderRadius: 16,
          boxShadow: '0 2px 16px #93c5fd22',
          padding: 24,
          width: '100%',
          maxWidth: 520,
          marginBottom: 32
        }}>
          <h2 style={{ color: '#2563eb', fontWeight: 600, marginBottom: 12 }}>Multiplayer Chat</h2>
          <div style={{
            height: 180,
            overflowY: 'auto',
            background: '#f3f6fd',
            borderRadius: 8,
            padding: 12,
            marginBottom: 12,
            border: '1px solid #dbeafe'
          }}>
            {chatMessages.map((msg, i) => (
              <div key={i} style={{ color: msg.system ? '#2563eb' : '#334155', fontWeight: msg.system ? 600 : 400, marginBottom: 4 }}>
                {msg.text}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              placeholder="Type a message..."
              style={{ flex: 1, padding: '8px', borderRadius: 8, border: '1px solid #dbeafe', fontSize: 15 }}
              onKeyDown={e => { if (e.key === 'Enter') sendChat(); }}
            />
            <button onClick={sendChat} style={{
              background: 'linear-gradient(90deg, #2563eb 0%, #60a5fa 100%)',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              padding: '8px 18px',
              fontWeight: 600,
              fontSize: 15,
              boxShadow: '0 2px 8px #93c5fd55',
              cursor: 'pointer'
            }}>
              Send
            </button>
          </div>
        </div>
        {selectedGame ? (
          <div style={{
            background: 'white',
            borderRadius: 16,
            boxShadow: '0 2px 16px #93c5fd22',
            padding: 32,
            width: '100%',
            maxWidth: 520,
            marginTop: 16
          }}>
            <h2 style={{ color: '#2563eb', fontWeight: 600 }}>Workspace: {selectedGame.name}</h2>
            <p style={{ color: '#334155' }}>Objects: {selectedGame.objects.length}</p>
            {/* Scripting Editor */}
            <div style={{ marginTop: 24 }}>
              <h3 style={{ color: '#2563eb' }}>Game Script</h3>
              <textarea
                rows={8}
                style={{ width: '100%', borderRadius: 8, border: '1px solid #dbeafe', fontSize: 15, padding: 8 }}
                value={selectedGame.script || ''}
                onChange={e => {
                  const updated = { ...selectedGame, script: e.target.value };
                  setSelectedGame(updated);
                  setGames(games.map(g => g.id === updated.id ? updated : g));
                }}
                placeholder={'// Write JavaScript code for your game here'}
              />
            </div>
            {/* Dev Command Bar for Admins */}
            {isAdmin && (
              <div style={{ marginTop: 32, background: '#f3f6fd', borderRadius: 8, padding: 16, border: '1px solid #dbeafe' }}>
                <h3 style={{ color: '#ef4444' }}>Dev Command Bar</h3>
                <DevCommandBar />
              </div>
            )}
// ...existing code...
// Only keep the DevCommandBar defined at the top of the file
// ...existing code...
          </div>
        ) : (
          <div style={{ color: '#888', fontSize: 16, marginTop: 48 }}>Select a game from Explorer to edit its workspace.</div>
        )}
      </div>

      {/* Properties Panel */}
      <div style={{
        width: 280,
        background: 'linear-gradient(120deg, #f3f6fd 0%, #e0e7ff 100%)',
        borderLeft: '1px solid #dbeafe',
        padding: 24,
        boxShadow: '-2px 0 8px rgba(0,0,0,0.04)',
        borderRadius: '16px 0 0 16px'
      }}>
        <h3 style={{ marginTop: 0, color: '#2563eb', letterSpacing: 1 }}>Properties</h3>
        {selectedGame ? (
          <div style={{ color: '#334155', fontSize: 15 }}>
            <div><strong>Name:</strong> {selectedGame.name}</div>
            <div><strong>ID:</strong> {selectedGame.id}</div>
            <div><strong>Objects:</strong> {selectedGame.objects.length}</div>
            {/* Future: Show/edit more properties, scripts, multiplayer settings */}
          </div>
        ) : (
          <div style={{ color: '#888' }}>No game selected.</div>
        )}
        <hr style={{ margin: '24px 0' }} />
        <div>
          <strong style={{ color: '#334155' }}>Avatar</strong>
          <div style={{ color: '#2563eb', fontWeight: 500 }}>Name: {avatarName}</div>
        </div>
      </div>
    </div>
  );
}
