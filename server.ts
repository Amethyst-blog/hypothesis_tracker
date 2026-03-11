import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';

import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Initialize Database
const db = new Database('hypothesis-tracker.db');
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    nodes TEXT NOT NULL, -- JSON string
    edges TEXT NOT NULL, -- JSON string
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  )
`);

app.use(express.json());

// API Routes
app.get('/api/projects', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM projects ORDER BY updatedAt DESC');
    const projects = stmt.all().map((p: any) => ({
      ...p,
      nodes: JSON.parse(p.nodes),
      edges: JSON.parse(p.edges)
    }));
    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

app.post('/api/projects', (req, res) => {
  try {
    const { name, description } = req.body;
    const id = uuidv4();
    const now = new Date().toISOString();
    const newProject = {
      id,
      name,
      description,
      nodes: [],
      edges: [],
      createdAt: now,
      updatedAt: now
    };

    const stmt = db.prepare(`
      INSERT INTO projects (id, name, description, nodes, edges, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      newProject.id,
      newProject.name,
      newProject.description,
      JSON.stringify(newProject.nodes),
      JSON.stringify(newProject.edges),
      newProject.createdAt,
      newProject.updatedAt
    );

    res.status(201).json(newProject);
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

app.put('/api/projects/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, nodes, edges } = req.body;
    const updatedAt = new Date().toISOString();

    const stmt = db.prepare(`
      UPDATE projects 
      SET name = ?, description = ?, nodes = ?, edges = ?, updatedAt = ?
      WHERE id = ?
    `);

    const result = stmt.run(
      name,
      description,
      JSON.stringify(nodes),
      JSON.stringify(edges),
      updatedAt,
      id
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({ id, name, description, nodes, edges, updatedAt });
  } catch (error) {
    console.error('Error updating project:', error);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

app.delete('/api/projects/:id', (req, res) => {
  try {
    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM projects WHERE id = ?');
    const result = stmt.run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

// Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
