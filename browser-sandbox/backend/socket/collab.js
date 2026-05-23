const Project = require('../models/Project');
const db = require('../db');

// In-memory debounced save cache to prevent excessive DB writes
const saveQueue = new Map();

// Helper to save project content
const saveProjectToDb = async (projectId, files) => {
  if (db.isConnected()) {
    try {
      // files is a JavaScript Object, convert to Map for mongoose compatibility
      const filesMap = new Map(Object.entries(files));
      await Project.findByIdAndUpdate(projectId, { files: filesMap });
      console.log(`[Collab] Autosaved project ${projectId} to MongoDB`);
    } catch (err) {
      console.error(`[Collab] Error autosaving project ${projectId} to MongoDB:`, err);
    }
  } else {
    try {
      const localDb = db.getLocalDb();
      const projIndex = localDb.projects.findIndex(p => p._id === projectId);
      if (projIndex !== -1) {
        localDb.projects[projIndex].files = files;
        db.saveLocalDb(localDb);
        console.log(`[Collab] Autosaved project ${projectId} to Local JSON DB`);
      }
    } catch (err) {
      console.error(`[Collab] Error autosaving project ${projectId} to Local DB:`, err);
    }
  }
};

// Queue a project files update
const queueSave = (projectId, files) => {
  if (saveQueue.has(projectId)) {
    clearTimeout(saveQueue.get(projectId).timeout);
  }
  
  const timeout = setTimeout(() => {
    saveProjectToDb(projectId, files);
    saveQueue.delete(projectId);
  }, 2000); // 2 second debounce

  saveQueue.set(projectId, { files, timeout });
};

// Store active users per project
// Structure: Room ID -> Map of Socket ID -> User metadata
const activeCollaborators = new Map();

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket] User connected: ${socket.id}`);

    // Join workspace room
    socket.on('join-project', ({ projectId, username, color }) => {
      const room = `project:${projectId}`;
      socket.join(room);
      
      socket.projectId = projectId;
      socket.username = username || `Dev #${socket.id.slice(0, 4)}`;
      socket.userColor = color || '#3b82f6';
      
      console.log(`[Socket] User ${socket.username} joined room: ${room}`);

      // Add to active collaborators list
      if (!activeCollaborators.has(room)) {
        activeCollaborators.set(room, new Map());
      }
      activeCollaborators.get(room).set(socket.id, {
        id: socket.id,
        username: socket.username,
        color: socket.userColor,
        cursor: null
      });

      // Broadcast updated user list to everyone in room
      const currentUsers = Array.from(activeCollaborators.get(room).values());
      io.to(room).emit('collaborators-list', currentUsers);

      // Notify other users of new member
      socket.to(room).emit('user-joined', {
        id: socket.id,
        username: socket.username,
        color: socket.userColor
      });
    });

    // Handle code edits
    socket.on('code-change', ({ filePath, content, filesState }) => {
      const room = `project:${socket.projectId}`;
      if (!socket.projectId) return;

      // Broadcast changes to all other clients in the project room
      socket.to(room).emit('code-change', { filePath, content });

      // Save files state to db with debouncing
      if (filesState) {
        queueSave(socket.projectId, filesState);
      }
    });

    // Handle cursor moves
    socket.on('cursor-move', ({ filePath, cursorPosition }) => {
      const room = `project:${socket.projectId}`;
      if (!socket.projectId) return;

      const roomCollabs = activeCollaborators.get(room);
      if (roomCollabs && roomCollabs.has(socket.id)) {
        roomCollabs.get(socket.id).cursor = { filePath, ...cursorPosition };
      }

      // Broadcast cursor positioning to other users
      socket.to(room).emit('cursor-move', {
        userId: socket.id,
        username: socket.username,
        color: socket.userColor,
        filePath,
        cursorPosition
      });
    });

    // Handle file structures (create, delete, rename)
    socket.on('file-operation', ({ filesState }) => {
      const room = `project:${socket.projectId}`;
      if (!socket.projectId || !filesState) return;

      // Sync new file explorer structure
      socket.to(room).emit('file-operation', { filesState });
      
      // Save instantly
      saveProjectToDb(socket.projectId, filesState);
    });

    // Handle package installs
    socket.on('package-installed', ({ dependencies }) => {
      const room = `project:${socket.projectId}`;
      if (!socket.projectId || !dependencies) return;

      socket.to(room).emit('package-installed', { dependencies });
    });

    // Handle client disconnect
    socket.on('disconnect', () => {
      console.log(`[Socket] User disconnected: ${socket.id}`);
      const projectId = socket.projectId;
      
      if (projectId) {
        const room = `project:${projectId}`;
        const roomCollabs = activeCollaborators.get(room);
        
        if (roomCollabs) {
          roomCollabs.delete(socket.id);
          
          // If room is empty, delete it
          if (roomCollabs.size === 0) {
            activeCollaborators.delete(room);
            // Flush any pending debounced saves
            if (saveQueue.has(projectId)) {
              const pending = saveQueue.get(projectId);
              clearTimeout(pending.timeout);
              saveProjectToDb(projectId, pending.files);
              saveQueue.delete(projectId);
            }
          } else {
            // Broadcast new users list
            const currentUsers = Array.from(roomCollabs.values());
            io.to(room).emit('collaborators-list', currentUsers);
            socket.to(room).emit('user-left', { id: socket.id, username: socket.username });
          }
        }
      }
    });
  });
};
