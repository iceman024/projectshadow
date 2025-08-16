const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const path = require('path');
const app = express();

// Database setup - uses persistent volume on Fly.io
const dbPath = process.env.DB_PATH || './vault.db';
const db = new sqlite3.Database(dbPath);

// Initialize database
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS vault (
      id INTEGER PRIMARY KEY,
      key_hash TEXT NOT NULL,
      encrypted_data TEXT
    )
  `);
  
  // Set initial password
  bcrypt.hash('shadow123', 10, (err, hash) => {
    db.run(`
      INSERT OR IGNORE INTO vault (id, key_hash) 
      VALUES (1, ?)
    `, [hash]);
  });
});

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Routes
app.post('/login', (req, res) => {
  const password = req.body.password;
  
  db.get('SELECT key_hash FROM vault WHERE id = 1', (err, row) => {
    if (!row) return res.sendStatus(500);
    
    bcrypt.compare(password, row.key_hash, (err, result) => {
      result ? res.sendStatus(200) : res.sendStatus(401);
    });
  });
});

app.post('/save', (req, res) => {
  const data = req.body.data;
  
  db.run('UPDATE vault SET encrypted_data = ? WHERE id = 1', [data], (err) => {
    if (err) return res.sendStatus(500);
    res.sendStatus(200);
  });
});

app.post('/change-key', (req, res) => {
  const { currentKey, newKey } = req.body;
  
  db.get('SELECT key_hash FROM vault WHERE id = 1', async (err, row) => {
    if (!row) return res.sendStatus(500);
    
    bcrypt.compare(currentKey, row.key_hash, async (err, result) => {
      if (!result) return res.sendStatus(403);
      
      try {
        const newHash = await bcrypt.hash(newKey, 10);
        db.run('UPDATE vault SET key_hash = ? WHERE id = 1', [newHash]);
        res.sendStatus(200);
      } catch {
        res.sendStatus(500);
      }
    });
  });
});

// Serve vault page
app.get('/vault.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'vault.html'));
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`>> SHADOW ARCHIVE ACTIVE: http://localhost:${PORT}`);
});