import React, { useState, useEffect } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import Editor from '@monaco-editor/react';
import FileExplorer from './FileExplorer';
import PreviewPanel from './PreviewPanel';
import TerminalPanel from './TerminalPanel';
import AISidebar from './AISidebar';
import SettingsModal from './SettingsModal';
import CommandPalette from './CommandPalette';
import { 
  Play, Cloud, Code, Terminal as TermIcon, Cpu, 
  Settings, LogOut, Share2, PlusCircle, Check, X, FileCode
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function IDEWorkspace() {
  const {
    currentProject,
    activeTabs,
    activeFile,
    collaborators,
    syncStatus,
    openSettings,
    setOpenSettings,
    editorTheme,
    fontSize,
    closeWorkspace,
    setActiveFile,
    closeTab,
    writeFile,
    runCode,
    installDependency,
    addTerminalLog,
    emitCursorMove
  } = useWorkspace();

  const [activeSidebar, setActiveSidebar] = useState<'files' | 'ai'>('files');
  const [showPackageModal, setShowPackageModal] = useState(false);
  const [packageNameInput, setPackageNameInput] = useState('');
  const [installing, setInstalling] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showPalette, setShowPalette] = useState(false);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleShortcuts = (e: KeyboardEvent) => {
      // Command Palette: Ctrl+K / Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setShowPalette(prev => !prev);
      }
      // Run Code: Ctrl+Enter
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runCode();
        // Fire confetti on successful manual compile!
        confetti({ particleCount: 60, spread: 40, origin: { y: 0.9 } });
      }
      // Close palette on Esc
      if (e.key === 'Escape') {
        setShowPalette(false);
        setShowPackageModal(false);
      }
    };

    window.addEventListener('keydown', handleShortcuts);
    return () => window.removeEventListener('keydown', handleShortcuts);
  }, []);

  if (!currentProject) return null;

  const handleShareWorkspace = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    addTerminalLog('🔗 Workspace sharing URL link copied to clipboard!', 'success');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePackageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!packageNameInput.trim()) return;

    setInstalling(true);
    await installDependency(packageNameInput.trim());
    setInstalling(false);
    setPackageNameInput('');
    setShowPackageModal(false);
  };

  const activeContent = activeFile ? currentProject.files[activeFile]?.content || '' : '';

  return (
    <div className="h-screen bg-[#070a13] flex flex-col overflow-hidden text-slate-200 select-none">
      
      {/* Top Navigation Toolbar */}
      <header className="h-12 bg-slate-950/80 border-b border-slate-900 px-4 flex justify-between items-center shrink-0">
        
        {/* Workspace Title & sync indicator */}
        <div className="flex items-center gap-3">
          <div 
            onClick={closeWorkspace}
            className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-violet to-brand-cyan flex items-center justify-center cursor-pointer neon-glow-cyan hover:opacity-90 transition"
          >
            <Code className="text-slate-900 w-4 h-4 font-bold" />
          </div>

          <div className="flex flex-col text-left">
            <span className="text-xs font-bold font-mono tracking-wide text-slate-100 flex items-center gap-1.5">
              {currentProject.name}
              <span className="text-[10px] font-semibold px-1.5 py-0.2 bg-slate-900 border border-slate-800 rounded text-brand-cyan uppercase">
                {currentProject.template}
              </span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
              <Cloud className={`w-3.5 h-3.5 ${syncStatus === 'synced' ? 'text-emerald-400' : 'text-amber-400 animate-pulse'}`} />
              {syncStatus === 'synced' ? 'Autosaved' : 'Syncing changes...'}
            </span>
          </div>
        </div>

        {/* Center Prompt info */}
        <div 
          onClick={() => setShowPalette(true)}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/50 border border-slate-800 hover:border-slate-700 cursor-pointer text-[10px] font-mono text-slate-400 transition"
        >
          <span>Search or execute...</span>
          <span className="bg-slate-950 px-1.5 py-0.5 rounded border border-slate-900 font-bold uppercase text-[9px]">
            Ctrl + K
          </span>
        </div>

        {/* Right Action buttons & Collaborators */}
        <div className="flex items-center gap-4">
          
          {/* Active Collaborators presence indicators */}
          <div className="flex items-center -space-x-1.5">
            {collaborators.length > 0 && (
              <span className="text-[9px] font-bold font-mono text-slate-500 mr-2 uppercase">
                Collaborating:
              </span>
            )}
            {collaborators.map((user) => (
              <div 
                key={user.id}
                style={{ backgroundColor: user.color }}
                className="w-5.5 h-5.5 rounded-full border border-slate-950 flex items-center justify-center text-[10px] font-extrabold text-slate-900 font-sans"
                title={`${user.username} (Connected)`}
              >
                {user.username.slice(0, 1).toUpperCase()}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {/* Install packages button */}
            <button 
              onClick={() => setShowPackageModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-brand-violet/50 text-[11px] font-semibold transition cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5 text-brand-violet" />
              Dependencies
            </button>

            {/* Share button */}
            <button 
              onClick={handleShareWorkspace}
              className="p-1.5 rounded bg-slate-900 border border-slate-800 hover:border-brand-cyan/50 text-slate-400 hover:text-slate-200 transition cursor-pointer"
              title="Copy Collab URL"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-400 animate-pulse" /> : <Share2 className="w-4 h-4" />}
            </button>

            {/* Run code compilation */}
            <button 
              onClick={() => {
                runCode();
                confetti({ particleCount: 50, spread: 35, origin: { y: 0.9 } });
              }}
              className="flex items-center gap-1 px-4 py-1.5 bg-brand-cyan hover:bg-brand-cyan/90 text-slate-950 font-bold rounded-lg text-xs transition shadow-md shadow-brand-cyan/25 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Run
            </button>

            <span className="w-px h-5 bg-slate-900" />

            {/* settings toggle */}
            <button 
              onClick={() => setOpenSettings(true)}
              className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition cursor-pointer"
              title="Editor Preferences"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Exit Workspace */}
            <button 
              onClick={closeWorkspace}
              className="p-1.5 rounded bg-slate-900 border border-slate-800 hover:border-rose-500/50 text-slate-400 hover:text-rose-400 transition cursor-pointer"
              title="Exit Workspace"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>

      </header>

      {/* Main IDE Workspace panels split */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        
        {/* Left vertical narrow toggle panel */}
        <div className="w-10 bg-slate-950/90 border-r border-slate-900 flex flex-col justify-between items-center py-4 shrink-0">
          <div className="flex flex-col gap-5">
            <button 
              onClick={() => setActiveSidebar('files')}
              className={`p-2 rounded-lg transition ${activeSidebar === 'files' ? 'bg-slate-900 text-brand-cyan border border-slate-800' : 'text-slate-500 hover:text-slate-300'}`}
              title="File Explorer"
            >
              <FileCode className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setActiveSidebar('ai')}
              className={`p-2 rounded-lg transition ${activeSidebar === 'ai' ? 'bg-slate-900 text-brand-violet border border-slate-800' : 'text-slate-500 hover:text-slate-300'}`}
              title="AI coding Assistant"
            >
              <Cpu className="w-4 h-4" />
            </button>
          </div>

          <button 
            onClick={() => setOpenSettings(true)}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-300 transition"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* Collapsible Sidebar block */}
        <div className="w-[200px] sm:w-[240px] border-r border-slate-900 bg-slate-950/20 shrink-0">
          {activeSidebar === 'files' ? <FileExplorer /> : <AISidebar />}
        </div>

        {/* Middle IDE Code Editor & Terminal pane */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* Tabs header row */}
          <div className="h-9 bg-slate-950/60 border-b border-slate-900 flex items-center overflow-x-auto shrink-0 select-none">
            {activeTabs.map((tab) => {
              const isActive = activeFile === tab;
              const title = tab.split('/').pop() || tab;
              return (
                <div 
                  key={tab}
                  onClick={() => setActiveFile(tab)}
                  className={`h-full flex items-center gap-2 px-4 border-r border-slate-900 text-[10px] font-mono cursor-pointer transition select-none ${
                    isActive ? 'tab-active' : 'tab-inactive hover:bg-slate-900/10'
                  }`}
                >
                  <span>{title}</span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      closeTab(tab);
                    }}
                    className="p-0.5 rounded text-slate-500 hover:text-slate-300 hover:bg-slate-900 transition"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Monaco Editor frame */}
          <div className="flex-1 relative min-h-0 bg-[#0d111c]">
            {activeFile ? (
              <Editor
                height="100%"
                theme={editorTheme}
                path={activeFile}
                value={activeContent}
                onChange={(val) => {
                  if (val !== undefined) writeFile(activeFile, val);
                }}
                options={{
                  fontSize: fontSize,
                  fontFamily: "'Courier New', Courier, monospace",
                  minimap: { enabled: false },
                  automaticLayout: true,
                  scrollBeyondLastLine: false,
                  cursorBlinking: 'smooth',
                  padding: { top: 12, bottom: 12 }
                }}
                onMount={(editor, monaco) => {
                  // Cursor change listener to broadcast position coordinate
                  editor.onDidChangeCursorPosition((e) => {
                    emitCursorMove(activeFile, e.position.lineNumber, e.position.column);
                  });
                }}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 gap-2.5 bg-[#0d111c]">
                <Code className="w-12 h-12 text-slate-800" />
                <span className="text-xs font-mono">No active files selected. Open a file to start editing.</span>
                <span className="text-[10px] text-slate-500 font-mono">Press Ctrl + K to search files.</span>
              </div>
            )}
          </div>

          {/* Bottom resizable console logs panel */}
          <div className="h-[200px] border-t border-slate-900 shrink-0">
            <TerminalPanel />
          </div>

        </div>

        {/* Right Sandbox live preview panel */}
        <div className="w-[30%] min-w-[280px] shrink-0">
          <PreviewPanel />
        </div>

      </div>

      {/* Preferences Settings Modal */}
      <SettingsModal 
        isOpen={openSettings} 
        onClose={() => setOpenSettings(false)} 
      />

      {/* Fuzzy search Command Palette */}
      <CommandPalette 
        isOpen={showPalette} 
        onClose={() => setShowPalette(false)} 
      />

      {/* Package Installer modal dialog */}
      {showPackageModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel border-slate-800 w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl p-6 flex flex-col gap-5 text-left border-glowing font-mono text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-slate-900">
              <h3 className="font-bold text-sm text-slate-200">Npm Package Installer</h3>
              <button 
                onClick={() => setShowPackageModal(false)}
                className="text-slate-500 hover:text-slate-200"
              >
                [Esc]
              </button>
            </div>

            <form onSubmit={handlePackageSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-slate-400 uppercase text-[10px] font-bold">Package Name</label>
                <input 
                  type="text" 
                  value={packageNameInput}
                  onChange={(e) => setPackageNameInput(e.target.value)}
                  placeholder="lodash, axios, canvas-confetti..."
                  required
                  autoFocus
                  className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 focus:border-brand-cyan focus:outline-none text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-900/60">
                <button 
                  type="button"
                  onClick={() => setShowPackageModal(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-900 rounded-lg text-slate-500 text-[10px]"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={installing}
                  className="px-5 py-2 bg-brand-cyan hover:bg-brand-cyan/90 text-slate-950 font-bold rounded-lg text-[10px] cursor-pointer"
                >
                  {installing ? 'Installing...' : 'Run Install'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
