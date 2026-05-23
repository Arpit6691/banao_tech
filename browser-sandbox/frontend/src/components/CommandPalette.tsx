import { useState, useEffect, useRef } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { Search, FileText, Play, Settings, LogOut, Terminal } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const { 
    currentProject, 
    openFileInTab, 
    runCode, 
    setOpenSettings, 
    clearTerminal, 
    closeWorkspace 
  } = useWorkspace();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, filteredItems.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          handleExecute(filteredItems[selectedIndex]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, query, currentProject]);

  if (!isOpen || !currentProject) return null;

  // Build searchable items list (files + commands)
  const filesList = Object.keys(currentProject.files)
    .filter(path => !currentProject.files[path].isFolder)
    .map(path => ({
      type: 'file' as const,
      id: `file:${path}`,
      title: path,
      subtitle: 'Open file in editor tab',
      icon: <FileText className="w-4 h-4 text-cyan-400" />,
      action: () => openFileInTab(path)
    }));

  const commandsList = [
    { type: 'command' as const, id: 'cmd:run', title: 'Run Sandbox Code', subtitle: 'Compile and sync live preview iframe', icon: <Play className="w-4 h-4 text-emerald-400" />, action: () => runCode() },
    { type: 'command' as const, id: 'cmd:settings', title: 'Open Settings Preferences', subtitle: 'Modify Monaco Theme & Editor Fonts', icon: <Settings className="w-4 h-4 text-brand-violet" />, action: () => setOpenSettings(true) },
    { type: 'command' as const, id: 'cmd:clear', title: 'Clear Terminal Shell Logs', subtitle: 'Reset console list history', icon: <Terminal className="w-4 h-4 text-slate-400" />, action: () => clearTerminal() },
    { type: 'command' as const, id: 'cmd:close', title: 'Exit Sandbox Workspace', subtitle: 'Save all documents and return to Dashboard', icon: <LogOut className="w-4 h-4 text-rose-400" />, action: () => closeWorkspace() }
  ];

  const allItems = [...commandsList, ...filesList];
  
  const filteredItems = allItems.filter(item => 
    item.title.toLowerCase().includes(query.toLowerCase()) || 
    (item.subtitle && item.subtitle.toLowerCase().includes(query.toLowerCase()))
  );

  const handleExecute = (item: typeof allItems[0]) => {
    item.action();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-start justify-center pt-[15vh] p-4">
      <div className="glass-panel border-slate-800 w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl flex flex-col border-glowing">
        
        {/* Search header bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-900 bg-slate-950/50">
          <Search className="w-5 h-5 text-slate-500" />
          <input 
            ref={inputRef}
            type="text" 
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search files or execute terminal commands..."
            className="bg-transparent border-none outline-none w-full text-slate-200 text-sm font-mono placeholder-slate-600"
          />
          <span className="text-[10px] font-mono bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-slate-500 uppercase">
            ESC
          </span>
        </div>

        {/* Search output items */}
        <div className="max-h-[350px] overflow-y-auto p-2 flex flex-col gap-0.5 bg-slate-950/20">
          {filteredItems.length === 0 ? (
            <div className="text-center py-8 text-xs font-mono text-slate-500">
              No matching files or commands found.
            </div>
          ) : (
            filteredItems.map((item, idx) => (
              <div 
                key={item.id}
                onClick={() => handleExecute(item)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition ${
                  selectedIndex === idx 
                    ? 'bg-slate-900/80 border border-slate-800 text-slate-100' 
                    : 'border border-transparent text-slate-400 hover:bg-slate-900/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-1.5 bg-slate-950/70 border border-slate-900 rounded-md">
                    {item.icon}
                  </div>
                  <div className="text-left">
                    <p className={`text-xs font-mono font-semibold ${selectedIndex === idx ? 'text-brand-cyan' : 'text-slate-300'}`}>
                      {item.title}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <span className="text-[9px] font-mono text-slate-600 uppercase">
                  {item.type === 'file' ? 'File' : 'Action'}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Action Help Banner */}
        <div className="bg-slate-950/80 px-4 py-2 border-t border-slate-900 flex justify-between text-[10px] font-mono text-slate-500">
          <div className="flex gap-3">
            <span>↑↓ to navigate</span>
            <span>↵ to select</span>
          </div>
          <span>Banao Terminal Indexer</span>
        </div>
      </div>
    </div>
  );
}
