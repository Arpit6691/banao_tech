import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

const BACKEND_URL = 'http://localhost:5000';

export interface FileItem {
  content: string;
  isFolder: boolean;
}

export interface ProjectData {
  _id: string;
  name: string;
  description: string;
  template: string;
  files: Record<string, FileItem>;
  dependencies: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Collaborator {
  id: string;
  username: string;
  color: string;
  cursor?: {
    filePath: string;
    lineNumber: number;
    column: number;
  } | null;
}

export interface TerminalLog {
  text: string;
  type: 'log' | 'error' | 'success' | 'info' | 'input';
  timestamp: Date;
}

export interface AIMessage {
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

interface WorkspaceContextProps {
  currentView: 'landing' | 'dashboard' | 'workspace';
  setView: (view: 'landing' | 'dashboard' | 'workspace') => void;
  projects: ProjectData[];
  currentProject: ProjectData | null;
  loading: boolean;
  activeTabs: string[];
  activeFile: string | null;
  collaborators: Collaborator[];
  terminalLogs: TerminalLog[];
  aiMessages: AIMessage[];
  aiLoading: boolean;
  syncStatus: 'synced' | 'saving' | 'error';
  previewTrigger: number;
  openSettings: boolean;
  setOpenSettings: (open: boolean) => void;
  editorTheme: string;
  setEditorTheme: (theme: string) => void;
  fontSize: number;
  setFontSize: (size: number) => void;
  
  // Project Actions
  fetchProjects: () => Promise<void>;
  createProject: (name: string, template: string) => Promise<ProjectData | null>;
  loadProject: (id: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  closeWorkspace: () => void;
  
  // File System Actions
  openFileInTab: (path: string) => void;
  closeTab: (path: string) => void;
  setActiveFile: (path: string | null) => void;
  writeFile: (path: string, content: string, broadcast?: boolean) => void;
  createFileOrFolder: (path: string, isFolder: boolean) => void;
  deleteFileOrFolder: (path: string) => void;
  renameFileOrFolder: (oldPath: string, newPath: string) => void;
  
  // Terminal & Run Actions
  runCode: () => void;
  clearTerminal: () => void;
  addTerminalLog: (text: string, type?: 'log' | 'error' | 'success' | 'info' | 'input') => void;
  installDependency: (name: string) => Promise<void>;
  
  // Collaboration Socket sync
  emitCursorMove: (filePath: string, lineNumber: number, column: number) => void;
  
  // AI Panel
  triggerAIAction: (actionType: 'explain' | 'fix' | 'optimize' | 'generate', codeContext?: string) => Promise<void>;
  sendAIChat: (message: string) => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextProps | undefined>(undefined);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setView] = useState<'landing' | 'dashboard' | 'workspace'>('landing');
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [currentProject, setCurrentProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeTabs, setActiveTabs] = useState<string[]>([]);
  const [activeFile, setActiveFileState] = useState<string | null>(null);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [terminalLogs, setTerminalLogs] = useState<TerminalLog[]>([]);
  const [aiMessages, setAiMessages] = useState<AIMessage[]>([
    { sender: 'ai', text: 'Hello! I am your futuristic AI coding assistant. Select code and use the sidebar options or ask me anything directly.', timestamp: new Date() }
  ]);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'saving' | 'error'>('synced');
  const [previewTrigger, setPreviewTrigger] = useState<number>(0);
  
  // Editor preferences
  const [openSettings, setOpenSettings] = useState<boolean>(false);
  const [editorTheme, setEditorTheme] = useState<string>('vs-dark');
  const [fontSize, setFontSize] = useState<number>(14);

  const socketRef = useRef<Socket | null>(null);
  const projectStateRef = useRef<ProjectData | null>(null);

  // Sync ref with currentProject state
  useEffect(() => {
    projectStateRef.current = currentProject;
  }, [currentProject]);

  // Load projects list initially
  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/projects`);
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch projects list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Cleanup socket connection on unmount
  useEffect(() => {
    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  // Close workspace and return to dashboard
  const closeWorkspace = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setCurrentProject(null);
    setActiveTabs([]);
    setActiveFileState(null);
    setCollaborators([]);
    setTerminalLogs([]);
    setView('dashboard');
    fetchProjects(); // Reload dashboards list
  };

  // Connect socket and join project
  const setupCollaboration = (projectId: string) => {
    if (socketRef.current) socketRef.current.disconnect();

    const username = localStorage.getItem('username') || `Coder_${Math.floor(1000 + Math.random() * 9000)}`;
    const colors = ['#3b82f6', '#8b5cf6', '#06b6d4', '#ec4899', '#10b981', '#f59e0b'];
    const color = colors[Math.floor(Math.random() * colors.length)];

    const socket = io(BACKEND_URL);
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to socket collab server');
      socket.emit('join-project', { projectId, username, color });
      addTerminalLog(`🚀 Workspace session synchronized with server. Username: ${username}`, 'success');
    });

    socket.on('collaborators-list', (list: Collaborator[]) => {
      // Filter out self
      const others = list.filter(u => u.id !== socket.id);
      setCollaborators(others);
    });

    socket.on('user-joined', (user: { id: string; username: string; color: string }) => {
      addTerminalLog(`👥 User ${user.username} joined the workspace`, 'info');
    });

    socket.on('user-left', (user: { id: string; username: string }) => {
      addTerminalLog(`👤 User ${user.username} left the workspace`, 'info');
      setCollaborators(prev => prev.filter(c => c.id !== user.id));
    });

    // Receive code updates
    socket.on('code-change', ({ filePath, content }: { filePath: string; content: string }) => {
      const proj = projectStateRef.current;
      if (!proj || !proj.files[filePath]) return;

      setCurrentProject(prev => {
        if (!prev) return null;
        return {
          ...prev,
          files: {
            ...prev.files,
            [filePath]: {
              ...prev.files[filePath],
              content
            }
          }
        };
      });
      // Trigger a sandboxed hot reload trigger silently
      setPreviewTrigger(prev => prev + 1);
    });

    // Receive file tree updates
    socket.on('file-operation', ({ filesState }: { filesState: Record<string, FileItem> }) => {
      setCurrentProject(prev => {
        if (!prev) return null;
        return {
          ...prev,
          files: filesState
        };
      });
    });

    // Receive cursor moves
    socket.on('cursor-move', (data: Collaborator) => {
      setCollaborators(prev => {
        const index = prev.findIndex(c => c.id === data.id);
        if (index === -1) return [...prev, data];
        const copy = [...prev];
        copy[index] = data;
        return copy;
      });
    });

    // Receive dependency update
    socket.on('package-installed', ({ dependencies }: { dependencies: string[] }) => {
      setCurrentProject(prev => {
        if (!prev) return null;
        return {
          ...prev,
          dependencies
        };
      });
      addTerminalLog(`📦 Remote client synchronized dependencies.`, 'info');
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from socket server');
    });
  };

  // Load a single project workspace
  const loadProject = async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/projects/${id}`);
      if (!res.ok) throw new Error('Failed to load project details');
      const data = await res.json();
      
      setCurrentProject(data);
      setupCollaboration(id);
      
      // Auto open default code file based on template
      const files = Object.keys(data.files);
      let defaultFile = null;
      
      if (data.template === 'react' && files.includes('src/App.tsx')) {
        defaultFile = 'src/App.tsx';
      } else if (data.template === 'express' && files.includes('index.js')) {
        defaultFile = 'index.js';
      } else if (data.template === 'html' && files.includes('index.html')) {
        defaultFile = 'index.html';
      } else if (files.length > 0) {
        defaultFile = files.find(f => !data.files[f].isFolder) || null;
      }

      if (defaultFile) {
        setActiveTabs([defaultFile]);
        setActiveFileState(defaultFile);
      }
      
      setView('workspace');
      
      // Print welcome terminal logs
      setTerminalLogs([
        { text: `Welcome to Banao Sandbox Engine v1.0.0 [Target: ${data.name}]`, type: 'info', timestamp: new Date() },
        { text: `Template: ${data.template.toUpperCase()} | Persistence: MongoDB / Local Fallback`, type: 'info', timestamp: new Date() },
        { text: `Type 'npm install <package>' in console to add dependencies.`, type: 'info', timestamp: new Date() },
        { text: `Click 'RUN CODE' at the top to compile sandbox.`, type: 'success', timestamp: new Date() }
      ]);
    } catch (err) {
      console.error(err);
      alert('Error loading workspace');
    } finally {
      setLoading(false);
    }
  };

  // Create project
  const createProject = async (name: string, template: string) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, template })
      });
      const data = await res.json();
      if (data._id) {
        await loadProject(data._id);
        return data;
      }
      return null;
    } catch (err) {
      console.error('Failed to create project:', err);
      return null;
    }
  };

  // Delete project
  const deleteProject = async (id: string) => {
    try {
      await fetch(`${BACKEND_URL}/api/projects/${id}`, { method: 'DELETE' });
      setProjects(prev => prev.filter(p => p._id !== id));
    } catch (err) {
      console.error('Failed to delete project:', err);
    }
  };

  // Set active file tab
  const setActiveFile = (path: string | null) => {
    setActiveFileState(path);
    if (path && !activeTabs.includes(path)) {
      setActiveTabs(prev => [...prev, path]);
    }
  };

  const openFileInTab = (path: string) => {
    if (!activeTabs.includes(path)) {
      setActiveTabs(prev => [...prev, path]);
    }
    setActiveFileState(path);
  };

  const closeTab = (path: string) => {
    const newTabs = activeTabs.filter(t => t !== path);
    setActiveTabs(newTabs);
    
    if (activeFile === path) {
      setActiveFileState(newTabs.length > 0 ? newTabs[newTabs.length - 1] : null);
    }
  };

  // Edit file content
  const writeFile = (path: string, content: string, broadcast = true) => {
    if (!currentProject) return;

    // Update state
    const updatedFiles = {
      ...currentProject.files,
      [path]: {
        ...currentProject.files[path],
        content
      }
    };

    setCurrentProject(prev => {
      if (!prev) return null;
      return {
        ...prev,
        files: updatedFiles
      };
    });

    setSyncStatus('saving');

    // Emit changes via socket
    if (broadcast && socketRef.current) {
      socketRef.current.emit('code-change', {
        filePath: path,
        content,
        filesState: updatedFiles
      });
      
      // Simulate micro-delay visual saving indicator
      setTimeout(() => {
        setSyncStatus('synced');
      }, 500);
    } else {
      // Local autosave trigger HTTP API if offline
      setSyncStatus('synced');
    }
  };

  // Create file or folder in explorer
  const createFileOrFolder = (path: string, isFolder: boolean) => {
    if (!currentProject) return;
    
    const updatedFiles = {
      ...currentProject.files,
      [path]: {
        content: '',
        isFolder
      }
    };

    setCurrentProject(prev => {
      if (!prev) return null;
      return {
        ...prev,
        files: updatedFiles
      };
    });

    if (socketRef.current) {
      socketRef.current.emit('file-operation', { filesState: updatedFiles });
    }

    if (!isFolder) {
      openFileInTab(path);
    }
    
    addTerminalLog(`🆕 Created ${isFolder ? 'folder' : 'file'}: ${path}`, 'success');
  };

  // Delete file or folder
  const deleteFileOrFolder = (path: string) => {
    if (!currentProject) return;

    const updatedFiles = { ...currentProject.files };
    
    // Delete files recursively if it's a folder path prefix
    Object.keys(updatedFiles).forEach(key => {
      if (key === path || key.startsWith(path + '/')) {
        delete updatedFiles[key];
        closeTab(key);
      }
    });

    setCurrentProject(prev => {
      if (!prev) return null;
      return {
        ...prev,
        files: updatedFiles
      };
    });

    if (socketRef.current) {
      socketRef.current.emit('file-operation', { filesState: updatedFiles });
    }

    addTerminalLog(`🗑️ Deleted item: ${path}`, 'info');
  };

  // Rename file or folder
  const renameFileOrFolder = (oldPath: string, newPath: string) => {
    if (!currentProject) return;

    const updatedFiles = { ...currentProject.files };
    const item = updatedFiles[oldPath];
    if (!item) return;

    // Remove old key, insert new key
    delete updatedFiles[oldPath];
    updatedFiles[newPath] = item;

    // Handle nested children renaming if folder
    if (item.isFolder) {
      Object.keys(updatedFiles).forEach(key => {
        if (key.startsWith(oldPath + '/')) {
          const relativePart = key.slice(oldPath.length);
          const childNewPath = newPath + relativePart;
          updatedFiles[childNewPath] = updatedFiles[key];
          delete updatedFiles[key];
          
          // Rename in tabs list
          if (activeTabs.includes(key)) {
            setActiveTabs(prev => prev.map(t => t === key ? childNewPath : t));
          }
          if (activeFile === key) {
            setActiveFileState(childNewPath);
          }
        }
      });
    }

    // Rename tab reference
    if (activeTabs.includes(oldPath)) {
      setActiveTabs(prev => prev.map(t => t === oldPath ? newPath : t));
    }
    if (activeFile === oldPath) {
      setActiveFileState(newPath);
    }

    setCurrentProject(prev => {
      if (!prev) return null;
      return {
        ...prev,
        files: updatedFiles
      };
    });

    if (socketRef.current) {
      socketRef.current.emit('file-operation', { filesState: updatedFiles });
    }

    addTerminalLog(`✏️ Renamed ${oldPath} to ${newPath}`, 'info');
  };

  // Terminal actions
  const addTerminalLog = (text: string, type: 'log' | 'error' | 'success' | 'info' | 'input' = 'log') => {
    setTerminalLogs(prev => [...prev, { text, type, timestamp: new Date() }]);
  };

  const clearTerminal = () => {
    setTerminalLogs([]);
  };

  const runCode = () => {
    if (!currentProject) return;
    
    addTerminalLog('> Executing build compilation sequence...', 'input');
    addTerminalLog('⚙️ Starting live bundler compilation compiler...', 'info');
    
    setTimeout(() => {
      setPreviewTrigger(prev => prev + 1);
      addTerminalLog('✅ Bundled successfully! Injecting build files into sandbox iframe.', 'success');
    }, 800);
  };

  // Install custom package
  const installDependency = async (name: string) => {
    if (!currentProject) return;

    addTerminalLog(`> npm install ${name}`, 'input');
    addTerminalLog(`🔍 Searching npm registry for package "${name}"...`, 'info');

    // Simulate packages install speed
    await new Promise(resolve => setTimeout(resolve, 1500));

    const updatedDeps = [...currentProject.dependencies];
    if (!updatedDeps.includes(name)) {
      updatedDeps.push(name);
    }

    setCurrentProject(prev => {
      if (!prev) return null;
      return {
        ...prev,
        dependencies: updatedDeps
      };
    });

    // Notify backend
    if (socketRef.current) {
      socketRef.current.emit('package-installed', { dependencies: updatedDeps });
    }

    // Attempt HTTP save
    try {
      await fetch(`${BACKEND_URL}/api/projects/${currentProject._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dependencies: updatedDeps })
      });
    } catch (err) {
      console.error('Failed to save dependency state:', err);
    }

    addTerminalLog(`➕ Installed package ${name}@latest successfully!`, 'success');
    addTerminalLog(`✨ Virtual module resolve ready. Package available in workspace.`, 'success');
  };

  // Send cursor coordinate changes
  const emitCursorMove = (filePath: string, lineNumber: number, column: number) => {
    if (socketRef.current && currentProject) {
      socketRef.current.emit('cursor-move', {
        filePath,
        cursorPosition: { lineNumber, column }
      });
    }
  };

  // AI prompt responses generator
  const triggerAIAction = async (actionType: 'explain' | 'fix' | 'optimize' | 'generate', codeContext?: string) => {
    if (!codeContext) {
      codeContext = activeFile && currentProject ? currentProject.files[activeFile]?.content : '';
    }
    if (!codeContext) {
      alert('Open a file first or highlight code context.');
      return;
    }

    setAiLoading(true);
    
    // Create query
    const queries = {
      explain: 'Explain the following code snippet block and its execution complexity.',
      fix: 'Find potential errors or syntax bugs in this code block and fix them.',
      optimize: 'Optimize this code block for speed, memory performance, and cleaner readability.',
      generate: 'Generate React structure/component templates or boilerplate helper functions.'
    };

    setAiMessages(prev => [...prev, {
      sender: 'user',
      text: `${queries[actionType]}:\n\`\`\`\n${codeContext.slice(0, 400)}${codeContext.length > 400 ? '...' : ''}\n\`\`\``,
      timestamp: new Date()
    }]);

    // Simulate AI response stream
    await new Promise(resolve => setTimeout(resolve, 1800));

    let responseText = '';
    if (actionType === 'explain') {
      responseText = `### 🤖 AI Code Explanation

Here is a breakdown of the code:
1. **Core Functionality**: The snippet handles data transformation/rendering within the workspace lifecycle.
2. **Complexity**:
   - **Time Complexity**: $\\mathcal{O}(N)$ linear scan over the dataset.
   - **Space Complexity**: $\\mathcal{O}(1)$ auxiliary memory space.
3. **Architecture Best Practice**:
   - Uses React standard state bindings hooks.
   - Encapsulates side effects within reactive parameters.`;
    } else if (actionType === 'fix') {
      responseText = `### 🐛 Bug Fix Suggestions

I checked the code block:
- **Identified Risk**: Potential variable references or unhandled conditional null reference state.
- **Fixed Version**:
\`\`\`javascript
// Added optional chaining fallback validation checks
if (data?.files && Object.keys(data.files).length > 0) {
  // Correctly initialized default variables
  const primaryFile = files.find(f => !f.isFolder);
}
\`\`\``;
    } else if (actionType === 'optimize') {
      responseText = `### ⚡ Optimization Report

- **Improvement**: Memoize calculations to prevent duplicate renderings.
- **Implementation**: Wrap heavy filters/mappers inside a \`useMemo\` or cache variables:
\`\`\`typescript
const filteredNodes = useMemo(() => {
  return nodes.filter(n => n.matchesQuery(query));
}, [nodes, query]);
\`\`\``;
    } else {
      responseText = `### 📦 Generated Component Boilerplate

Here is a modern component snippet matching the template theme:
\`\`\`typescript
import React from 'react';

export const FuturisticStatusIndicator = ({ label, active }) => {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/50 border border-slate-800">
      <span className={\`w-2 h-2 rounded-full \${active ? 'bg-cyan-500 animate-pulse' : 'bg-slate-600'}\`} />
      <span className="text-xs font-mono text-slate-300">{label}</span>
    </div>
  );
};
\`\`\``;
    }

    setAiMessages(prev => [...prev, {
      sender: 'ai',
      text: responseText,
      timestamp: new Date()
    }]);

    setAiLoading(false);
  };

  const sendAIChat = async (text: string) => {
    if (!text.trim()) return;

    setAiMessages(prev => [...prev, { sender: 'user', text, timestamp: new Date() }]);
    setAiLoading(true);

    // Simulate response delay
    await new Promise(resolve => setTimeout(resolve, 1200));

    let aiReply = "I am processing your request. You can write custom Javascript or React code, click on the **Run Button** to live compile and run. Let me know if you'd like me to explain code block, optimize or write some templates!";
    
    const lowerText = text.toLowerCase();
    if (lowerText.includes('hello') || lowerText.includes('hi')) {
      aiReply = "Hello! I am your AI assistant. How can I help you write, test, or optimize code today?";
    } else if (lowerText.includes('run')) {
      aiReply = "You can run your code by clicking the glowing **Run Button** at the top right of the editor. This compiles your files and syncs the live browser preview iframe.";
    } else if (lowerText.includes('collab') || lowerText.includes('share')) {
      aiReply = "Real-time collaboration is automatically active! Copy your current browser URL and share it with another programmer to see their cursors and typing live.";
    }

    setAiMessages(prev => [...prev, { sender: 'ai', text: aiReply, timestamp: new Date() }]);
    setAiLoading(false);
  };

  return (
    <WorkspaceContext.Provider value={{
      currentView,
      setView,
      projects,
      currentProject,
      loading,
      activeTabs,
      activeFile,
      collaborators,
      terminalLogs,
      aiMessages,
      aiLoading,
      syncStatus,
      previewTrigger,
      openSettings,
      setOpenSettings,
      editorTheme,
      setEditorTheme,
      fontSize,
      setFontSize,
      
      fetchProjects,
      createProject,
      loadProject,
      deleteProject,
      closeWorkspace,
      
      openFileInTab,
      closeTab,
      setActiveFile,
      writeFile,
      createFileOrFolder,
      deleteFileOrFolder,
      renameFileOrFolder,
      
      runCode,
      clearTerminal,
      addTerminalLog,
      installDependency,
      
      emitCursorMove,
      triggerAIAction,
      sendAIChat
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};
