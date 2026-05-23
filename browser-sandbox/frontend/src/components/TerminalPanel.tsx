import React, { useState, useEffect, useRef } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { Terminal, Trash2 } from 'lucide-react';

export default function TerminalPanel() {
  const { terminalLogs, addTerminalLog, clearTerminal, installDependency } = useWorkspace();
  const [inputVal, setInputVal] = useState('');
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom when logs update
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLogs]);

  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = inputVal.trim();
    if (!cmd) return;

    setInputVal('');
    addTerminalLog(cmd, 'input');

    const parts = cmd.split(' ');
    const command = parts[0];

    if (command === 'clear') {
      clearTerminal();
    } else if (command === 'help') {
      addTerminalLog('Available Shell Commands:', 'info');
      addTerminalLog('  npm install <pkg>  - Mock install a frontend dependency module', 'info');
      addTerminalLog('  clear              - Reset logs terminal panel buffer', 'info');
      addTerminalLog('  ls                 - List project files map references', 'info');
      addTerminalLog('  help               - Display current system command checklist', 'info');
    } else if (command === 'npm' && parts[1] === 'install') {
      const depName = parts[2];
      if (!depName) {
        addTerminalLog('npm ERR! Please specify a package: npm install <packageName>', 'error');
      } else {
        await installDependency(depName);
      }
    } else if (command === 'ls') {
      addTerminalLog('Index Listings:', 'info');
      addTerminalLog('  src/', 'info');
      addTerminalLog('  public/', 'info');
      addTerminalLog('  package.json', 'info');
    } else {
      addTerminalLog(`bash: command not found: ${command}. Type 'help' to review shell list.`, 'error');
    }
  };

  const getLogStyle = (type: string) => {
    switch (type) {
      case 'error':
        return 'text-rose-400';
      case 'success':
        return 'text-emerald-400';
      case 'info':
        return 'text-cyan-400 font-bold';
      case 'input':
        return 'text-brand-violet font-semibold';
      default:
        return 'text-slate-300';
    }
  };

  return (
    <div className="flex flex-col bg-slate-950/90 text-slate-300 font-mono text-xs p-4 h-full relative overflow-hidden select-text select-all">
      
      {/* Header operations */}
      <div className="flex justify-between items-center pb-2 border-b border-slate-900 mb-3 shrink-0">
        <span className="flex items-center gap-1.5 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
          <Terminal className="w-3.5 h-3.5 text-brand-cyan" />
          Interactive Terminal Console
        </span>
        <button 
          onClick={clearTerminal}
          className="text-slate-600 hover:text-slate-400 transition"
          title="Clear Logs"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Logs Scroll container */}
      <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-1 min-h-0 select-text">
        {terminalLogs.length === 0 ? (
          <div className="text-slate-600 italic py-2">Terminal buffer cleared. Console idle.</div>
        ) : (
          terminalLogs.map((log, idx) => (
            <div key={idx} className="leading-relaxed whitespace-pre-wrap text-left">
              {log.type === 'input' && <span className="text-slate-600 mr-1.5">$</span>}
              <span className={getLogStyle(log.type)}>{log.text}</span>
            </div>
          ))
        )}
        <div ref={terminalEndRef} />
      </div>

      {/* Interactive terminal input prompt */}
      <form onSubmit={handleCommandSubmit} className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-900 shrink-0">
        <span className="text-brand-cyan font-bold select-none">$</span>
        <input 
          type="text" 
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Type 'help' or commands (e.g. 'npm install lucide-react')..."
          className="flex-1 bg-transparent border-none outline-none text-slate-200 font-mono text-xs placeholder-slate-700"
        />
      </form>

    </div>
  );
}
