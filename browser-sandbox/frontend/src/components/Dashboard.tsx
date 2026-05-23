import React, { useState, useEffect } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { Terminal, Plus, Trash2, FolderCode, BookOpen, Clock, Activity, Code2, Globe, Cpu } from 'lucide-react';

export default function Dashboard() {
  const { 
    projects, 
    fetchProjects, 
    createProject, 
    loadProject, 
    deleteProject, 
    loading 
  } = useWorkspace();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('html');
  const [creating, setCreating] = useState(false);

  // Reload projects list
  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    setCreating(true);
    const created = await createProject(newProjectName, selectedTemplate);
    setCreating(false);
    
    if (created) {
      setNewProjectName('');
      setShowCreateModal(false);
    } else {
      alert('Failed to create project');
    }
  };

  const templatesList = [
    { id: 'html', name: 'HTML5/JS Starter', desc: 'Vanilla HTML, CSS and ES6 runner with iframe execution.', icon: <Globe className="text-cyan-400 w-5 h-5" /> },
    { id: 'react', name: 'Vite + React App', desc: 'Modern React compilation framework mock workspace.', icon: <Code2 className="text-violet-400 w-5 h-5" /> },
    { id: 'express', name: 'Express API Server', desc: 'Node.js and Express backend environment server mockup.', icon: <Cpu className="text-pink-400 w-5 h-5" /> }
  ];

  return (
    <div className="min-height-screen bg-[#070a13] grid-bg relative text-slate-200 p-6 md:p-10">
      
      {/* Glow Effects */}
      <div className="absolute top-[-10%] right-[10%] w-[500px] h-[500px] rounded-full bg-cyan-600/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[5%] left-[5%] w-[400px] h-[400px] rounded-full bg-violet-600/5 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto flex flex-col gap-8 relative z-10">
        
        {/* Header Block */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-900">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-violet to-brand-cyan flex items-center justify-center neon-glow-cyan">
                <Terminal className="text-slate-900 w-4 h-4 font-bold" />
              </div>
              Developer Dashboard
            </h1>
            <p className="text-sm text-slate-400 mt-1">Manage sandboxes, start projects, and evaluate developer workspaces.</p>
          </div>

          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-cyan hover:bg-brand-cyan/90 text-slate-950 font-bold transition duration-200 shadow-md shadow-brand-cyan/25 cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            New Workspace
          </button>
        </div>

        {/* Analytics Statistics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel border-slate-800 p-5 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-mono text-slate-400 uppercase">Active Sandboxes</p>
              <h2 className="text-2xl font-bold font-mono text-slate-100 mt-1">{projects.length}</h2>
            </div>
            <FolderCode className="text-brand-violet w-8 h-8 opacity-70" />
          </div>

          <div className="glass-panel border-slate-800 p-5 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-mono text-slate-400 uppercase">System Uptime</p>
              <h2 className="text-2xl font-bold font-mono text-slate-100 mt-1">99.98%</h2>
            </div>
            <Activity className="text-emerald-400 w-8 h-8 opacity-70 animate-pulse" />
          </div>

          <div className="glass-panel border-slate-800 p-5 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-mono text-slate-400 uppercase">Daily Commits</p>
              <h2 className="text-2xl font-bold font-mono text-slate-100 mt-1">1,248</h2>
            </div>
            <Clock className="text-brand-cyan w-8 h-8 opacity-70" />
          </div>

          <div className="glass-panel border-slate-800 p-5 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs font-mono text-slate-400 uppercase">AI Load Allocation</p>
              <h2 className="text-2xl font-bold font-mono text-slate-100 mt-1">3.4%</h2>
            </div>
            <BookOpen className="text-pink-400 w-8 h-8 opacity-70" />
          </div>
        </div>

        {/* Grid Layouts: left: Recent workspaces, right: Quick templates launch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Workspaces Section */}
          <div className="lg:col-span-8 flex flex-col gap-4 text-left">
            <h2 className="text-lg font-bold font-mono tracking-wider text-slate-300 uppercase flex items-center gap-2">
              <FolderCode className="w-5 h-5 text-brand-violet" />
              Your Coding Projects
            </h2>

            {loading ? (
              <div className="glass-panel border-slate-800 p-12 text-center rounded-xl flex flex-col items-center justify-center gap-2">
                <div className="w-10 h-10 border-2 border-brand-cyan border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-slate-500 font-mono">Synchronizing projects repository...</span>
              </div>
            ) : projects.length === 0 ? (
              <div className="glass-panel border-slate-800 p-12 text-center rounded-xl flex flex-col items-center gap-3">
                <FolderCode className="w-12 h-12 text-slate-700" />
                <p className="text-slate-400 font-semibold">No sandboxes found</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">Create a new sandbox using the button above or pick a template from the right sidebar to start coding.</p>
                <button 
                  onClick={() => setShowCreateModal(true)}
                  className="mt-3 px-5 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-brand-violet text-slate-200 text-sm transition"
                >
                  Create Project
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {projects.map((proj) => (
                  <div 
                    key={proj._id} 
                    className="glass-panel border-slate-800 p-5 rounded-xl hover:border-brand-cyan/40 transition duration-200 flex flex-col justify-between h-[180px] shadow-lg hover:shadow-cyan-900/10 group relative"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-950/60 border border-slate-800 uppercase text-brand-violet">
                          {proj.template}
                        </span>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`Delete project "${proj.name}"?`)) {
                              deleteProject(proj._id);
                            }
                          }}
                          className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-slate-900 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <h3 className="font-bold text-slate-100 mt-3 group-hover:text-brand-cyan transition">{proj.name}</h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{proj.description}</p>
                    </div>

                    <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-900/60">
                      <span className="text-[10px] font-mono text-slate-500">
                        {proj.createdAt ? new Date(proj.createdAt).toLocaleDateString() : 'Active Session'}
                      </span>
                      <button 
                        onClick={() => loadProject(proj._id)}
                        className="text-xs font-bold text-brand-cyan hover:underline cursor-pointer"
                      >
                        Launch IDE →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Starter Templates */}
          <div className="lg:col-span-4 flex flex-col gap-4 text-left">
            <h2 className="text-lg font-bold font-mono tracking-wider text-slate-300 uppercase flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-brand-cyan" />
              Starter Templates
            </h2>

            <div className="flex flex-col gap-3">
              {templatesList.map((tmpl) => (
                <div 
                  key={tmpl.id} 
                  onClick={() => {
                    setSelectedTemplate(tmpl.id);
                    setNewProjectName(`Starter ${tmpl.name}`);
                    setShowCreateModal(true);
                  }}
                  className="glass-panel border-slate-800 p-4 rounded-xl hover:border-brand-violet/40 cursor-pointer transition duration-200 flex gap-4 items-center"
                >
                  <div className="p-2.5 bg-slate-950/70 border border-slate-800/80 rounded-lg">
                    {tmpl.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-slate-200">{tmpl.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{tmpl.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Tips */}
            <div className="glass-panel border-brand-violet/20 bg-brand-violet/5 p-4 rounded-xl border mt-3 text-xs leading-relaxed text-slate-400">
              <h4 className="font-bold text-slate-200 mb-1.5 flex items-center gap-1.5 font-mono">💡 Assessments Tip:</h4>
              Open a workspace template, customize code in the explorer, click Run to live preview, and then copy the workspace URL to share with another assessor. They can edit and view live changes instantly!
            </div>
          </div>

        </div>

      </div>

      {/* New Project Dialog Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel border-slate-800 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-6 flex flex-col gap-5 text-left border-glowing">
            <div className="flex justify-between items-center pb-3 border-b border-slate-900">
              <h3 className="font-bold text-lg text-slate-200 font-mono">Create New Workspace Sandbox</h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="text-slate-500 hover:text-slate-200 text-sm font-mono"
              >
                [Esc]
              </button>
            </div>

            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Sandbox Name</label>
                <input 
                  type="text" 
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="my-creative-sandbox"
                  required
                  autoFocus
                  className="bg-slate-950/80 border border-slate-800 rounded-lg px-4 py-2.5 focus:border-brand-cyan focus:outline-none text-sm text-slate-200 font-mono"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase">Select Template Environment</label>
                <div className="grid grid-cols-3 gap-2">
                  {templatesList.map((t) => (
                    <div 
                      key={t.id}
                      onClick={() => setSelectedTemplate(t.id)}
                      className={`border rounded-lg p-3 text-center cursor-pointer flex flex-col items-center justify-center gap-2 transition ${
                        selectedTemplate === t.id 
                          ? 'border-brand-cyan bg-cyan-500/10 text-brand-cyan font-bold' 
                          : 'border-slate-800 bg-slate-950/20 hover:border-slate-700 text-slate-400'
                      }`}
                    >
                      {t.icon}
                      <span className="text-[10px] tracking-tight">{t.id.toUpperCase()}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-900/60 mt-2">
                <button 
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-950 hover:bg-slate-900 text-slate-400 text-xs font-mono transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 rounded-lg bg-brand-cyan hover:bg-brand-cyan/90 text-slate-950 font-bold text-xs font-mono flex items-center gap-1.5 transition cursor-pointer"
                >
                  {creating ? (
                    <>
                      <div className="w-3.5 h-3.5 border border-slate-950 border-t-transparent rounded-full animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Deploy Workspace'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
