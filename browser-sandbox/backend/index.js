require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const { v4: uuidv4 } = require('uuid');

const db = require('./db');
const Project = require('./models/Project');
const registerCollabHandlers = require('./socket/collab');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Connect to Database
db.connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`[Server] Running on http://localhost:${PORT}`);
  });
});

// Templates Data Boilerplate
const templates = {
  html: {
    name: 'Vanilla Web Dev',
    description: 'HTML5, CSS3, and JavaScript starter environment with visual sandbox live preview',
    files: {
      'index.html': {
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Premium Creative Sandbox</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="card-container">
    <div class="glow-card">
      <h1 class="title">Hello Developer!</h1>
      <p class="subtitle">Welcome to your premium, interactive coding environment.</p>
      <button id="action-btn">Trigger Interaction</button>
      <div id="status-box" class="hidden">✨ Hot Reload & Interaction Active!</div>
    </div>
  </div>
  <script src="script.js"></script>
</body>
</html>`,
        isFolder: false
      },
      'style.css': {
        content: `body {
  margin: 0;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: radial-gradient(circle at center, #1e1b4b 0%, #0f172a 100%);
  font-family: system-ui, -apple-system, sans-serif;
  color: #f8fafc;
  overflow: hidden;
}

.card-container {
  perspective: 1000px;
}

.glow-card {
  background: rgba(30, 41, 59, 0.4);
  border: 1px solid rgba(99, 102, 241, 0.3);
  backdrop-filter: blur(16px);
  padding: 40px;
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5), 0 0 40px rgba(99, 102, 241, 0.1);
  transition: all 0.3s ease;
  max-width: 400px;
}

.glow-card:hover {
  transform: translateY(-5px);
  border-color: rgba(6, 182, 212, 0.6);
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.6), 0 0 50px rgba(6, 182, 212, 0.2);
}

.title {
  margin: 0 0 10px;
  font-size: 2.2rem;
  background: linear-gradient(to right, #6366f1, #06b6d4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  color: #94a3b8;
  line-height: 1.6;
  margin-bottom: 24px;
}

button {
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
  border: none;
  color: white;
  padding: 12px 28px;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4);
  transition: all 0.2s ease;
}

button:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.6);
}

#status-box {
  margin-top: 20px;
  padding: 10px;
  background: rgba(6, 182, 212, 0.15);
  border: 1px solid rgba(6, 182, 212, 0.3);
  border-radius: 6px;
  color: #22d3ee;
  animation: fadeIn 0.4s ease;
}

.hidden {
  display: none;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}`,
        isFolder: false
      },
      'script.js': {
        content: `// Interaction trigger code
const button = document.getElementById('action-btn');
const statusBox = document.getElementById('status-box');

button.addEventListener('click', () => {
  statusBox.classList.toggle('hidden');
  console.log('User clicked custom action button inside iframe sandbox!');
});

// Logs are captured by terminal
console.log('HTML Sandbox platform compiled and rendered successfully! 🚀');
`,
        isFolder: false
      }
    },
    dependencies: []
  },

  react: {
    name: 'React Sandbox Starter',
    description: 'React template loaded with Hooks, and virtual DOM renderer mockup.',
    files: {
      'src/App.tsx': {
        content: `import React, { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);
  const [activeIdea, setActiveIdea] = useState('');

  const ideas = [
    "🤖 Explain complex code blocks using AI panel",
    "🎨 Modify styles inside style.css instantly",
    "🔌 Install tailwind, axios or custom npm modules",
    "👥 Share workspace URL to collaborate live"
  ];

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      background: 'radial-gradient(circle at center, #0f172a, #020617)',
      color: '#fff',
      fontFamily: 'system-ui, sans-serif',
      padding: '20px'
    }}>
      <div style={{
        maxWidth: '500px',
        padding: '30px',
        borderRadius: '16px',
        background: 'rgba(30, 41, 59, 0.5)',
        border: '1px solid rgba(139, 92, 246, 0.25)',
        backdropFilter: 'blur(12px)',
        textAlign: 'center',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)'
      }}>
        <h1 style={{
          fontSize: '2.5rem',
          margin: '0 0 10px',
          background: 'linear-gradient(to right, #a855f7, #ec4899)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Vite + React Sandbox
        </h1>
        
        <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginBottom: '24px' }}>
          Real-time collaborative preview compiling in the browser.
        </p>

        <button 
          onClick={() => {
            setCount(prev => prev + 1);
            console.log('React button counter incremented to: ' + (count + 1));
          }}
          style={{
            background: 'linear-gradient(135deg, #8b5cf6, #d946ef)',
            color: 'white',
            padding: '12px 24px',
            fontSize: '1rem',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold',
            boxShadow: '0 4px 14px rgba(139, 92, 246, 0.4)'
          }}
        >
          Count is {count}
        </button>

        <div style={{ marginTop: '30px', textAlign: 'left' }}>
          <h3 style={{ color: '#ec4899', fontSize: '1rem', marginBottom: '10px' }}>⚡ What to explore next:</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {ideas.map((idea, idx) => (
              <li 
                key={idx}
                onClick={() => {
                  setActiveIdea(idea);
                  console.log('Selected exploration item: ' + idea);
                }}
                style={{
                  background: activeIdea === idea ? 'rgba(236, 72, 153, 0.15)' : 'rgba(255,255,255,0.02)',
                  border: activeIdea === idea ? '1px solid #ec4899' : '1px solid rgba(255,255,255,0.05)',
                  padding: '10px',
                  borderRadius: '6px',
                  marginBottom: '8px',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  transition: '0.2s'
                }}
              >
                {idea}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}`,
        isFolder: false
      },
      'src/main.tsx': {
        content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

console.log('React rendering mounted onto DOM tree. Virtual DOM active. 🖥️');
`,
        isFolder: false
      },
      'index.html': {
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>React Application</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="src/main.tsx"></script>
</body>
</html>`,
        isFolder: false
      },
      'package.json': {
        content: `{
  "name": "react-starter",
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  }
}`,
        isFolder: false
      }
    },
    dependencies: ['react', 'react-dom']
  },

  express: {
    name: 'Node/Express API Server',
    description: 'Boilerplate project for developing and testing API endpoints',
    files: {
      'index.js': {
        content: `const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// Users mock database
const users = [
  { id: 1, name: 'Alice Smith', role: 'Software Architect' },
  { id: 2, name: 'Bob Jones', role: 'Full Stack Engineer' }
];

// Root Router
app.get('/', (req, res) => {
  console.log('GET request received on / root endpoint');
  res.json({
    status: 'online',
    platform: 'Sandbox API Engine',
    uptime: process.uptime(),
    documentation: '/api/users'
  });
});

// Users Router
app.get('/api/users', (req, res) => {
  console.log('GET request received on /api/users');
  res.json(users);
});

// Create User
app.post('/api/users', (req, res) => {
  const { name, role } = req.body;
  if (!name || !role) {
    return res.status(400).json({ error: 'Name and Role are required fields' });
  }
  const newUser = { id: users.length + 1, name, role };
  users.push(newUser);
  console.log('Created user:', newUser);
  res.status(201).json(newUser);
});

app.listen(PORT, () => {
  console.log('Express application sandbox listening on port ' + PORT);
});
`,
        isFolder: false
      },
      'package.json': {
        content: `{
  "name": "express-server-starter",
  "dependencies": {
    "express": "^4.19.2"
  }
}`,
        isFolder: false
      }
    },
    dependencies: ['express']
  }
};

// API Endpoint - Get All Projects
app.get('/api/projects', async (req, res) => {
  try {
    if (db.isConnected()) {
      const dbProjects = await Project.find().sort({ updatedAt: -1 });
      return res.json(dbProjects);
    } else {
      const localDb = db.getLocalDb();
      // Sort local by updatedAt (or mock creation time desc)
      const localProjects = [...localDb.projects].reverse();
      return res.json(localProjects);
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve project list: ' + err.message });
  }
});

// API Endpoint - Get Project Details
app.get('/api/projects/:id', async (req, res) => {
  const { id } = req.params;
  try {
    if (db.isConnected()) {
      const project = await Project.findById(id);
      if (!project) return res.status(404).json({ error: 'Project not found' });
      return res.json(project);
    } else {
      const localDb = db.getLocalDb();
      const project = localDb.projects.find(p => p._id === id);
      if (!project) return res.status(404).json({ error: 'Project not found' });
      return res.json(project);
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch project: ' + err.message });
  }
});

// API Endpoint - Create Project
app.post('/api/projects', async (req, res) => {
  const { name, template, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Project name is required' });

  const selectedTemplate = templates[template] || templates.html;
  const projectData = {
    name,
    description: description || selectedTemplate.description,
    template: template || 'html',
    files: selectedTemplate.files,
    dependencies: selectedTemplate.dependencies
  };

  try {
    if (db.isConnected()) {
      const newProject = new Project(projectData);
      const saved = await newProject.save();
      return res.status(201).json(saved);
    } else {
      const localDb = db.getLocalDb();
      const newProject = {
        _id: uuidv4(),
        ...projectData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      localDb.projects.push(newProject);
      db.saveLocalDb(localDb);
      return res.status(201).json(newProject);
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to create project: ' + err.message });
  }
});

// API Endpoint - Update Project Files or Metadata
app.put('/api/projects/:id', async (req, res) => {
  const { id } = req.params;
  const { name, description, files, dependencies } = req.body;

  try {
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (dependencies !== undefined) updateData.dependencies = dependencies;
    if (files !== undefined) {
      updateData.files = files; // For MongoDB we save mapping
    }

    if (db.isConnected()) {
      const updated = await Project.findByIdAndUpdate(id, updateData, { new: true });
      if (!updated) return res.status(404).json({ error: 'Project not found' });
      return res.json(updated);
    } else {
      const localDb = db.getLocalDb();
      const index = localDb.projects.findIndex(p => p._id === id);
      if (index === -1) return res.status(404).json({ error: 'Project not found' });

      const oldProject = localDb.projects[index];
      const updatedProject = {
        ...oldProject,
        ...updateData,
        updatedAt: new Date().toISOString()
      };
      localDb.projects[index] = updatedProject;
      db.saveLocalDb(localDb);
      return res.json(updatedProject);
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to update project: ' + err.message });
  }
});

// API Endpoint - Delete Project
app.delete('/api/projects/:id', async (req, res) => {
  const { id } = req.params;
  try {
    if (db.isConnected()) {
      const deleted = await Project.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: 'Project not found' });
      return res.json({ success: true, message: 'Project deleted successfully' });
    } else {
      const localDb = db.getLocalDb();
      const index = localDb.projects.findIndex(p => p._id === id);
      if (index === -1) return res.status(404).json({ error: 'Project not found' });

      localDb.projects.splice(index, 1);
      db.saveLocalDb(localDb);
      return res.json({ success: true, message: 'Project deleted successfully' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete project: ' + err.message });
  }
});

// Register collab ws socket.io listeners
registerCollabHandlers(io);
