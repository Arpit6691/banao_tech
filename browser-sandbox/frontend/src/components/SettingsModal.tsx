import React from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { Settings, Eye, Sliders, Type, Keyboard } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { 
    editorTheme, 
    setEditorTheme, 
    fontSize, 
    setFontSize 
  } = useWorkspace();

  if (!isOpen) return null;

  const themes = [
    { id: 'vs-dark', name: 'VS Code Dark' },
    { id: 'light', name: 'Standard Light' },
    { id: 'hc-black', name: 'High Contrast Black' }
  ];

  const shortcuts = [
    { keys: 'Ctrl + K / Cmd + K', desc: 'Open command palette finder' },
    { keys: 'Ctrl + S / Cmd + S', desc: 'Auto trigger formatting / save indicators' },
    { keys: 'Ctrl + Enter', desc: 'Compile / Run code sandbox execution' },
    { keys: 'Ctrl + \` / Cmd + \`', desc: 'Open / Focus simulated terminal logs' }
  ];

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="glass-panel border-slate-800 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-6 flex flex-col gap-6 text-left border-glowing">
        
        {/* Header bar */}
        <div className="flex justify-between items-center pb-3 border-b border-slate-900">
          <h3 className="font-bold text-lg text-slate-200 font-mono flex items-center gap-2">
            <Settings className="w-5 h-5 text-brand-cyan" />
            Editor Preferences
          </h3>
          <button 
            onClick={onClose}
            className="text-slate-500 hover:text-slate-200 text-sm font-mono"
          >
            [Close]
          </button>
        </div>

        {/* Configurations */}
        <div className="flex flex-col gap-5">
          {/* Theme Selector */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono text-slate-400 uppercase flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-brand-violet" />
              Editor Color Scheme
            </label>
            <div className="grid grid-cols-3 gap-2">
              {themes.map((t) => (
                <div 
                  key={t.id}
                  onClick={() => setEditorTheme(t.id)}
                  className={`border rounded-lg p-2.5 text-center cursor-pointer transition text-xs font-mono ${
                    editorTheme === t.id 
                      ? 'border-brand-cyan bg-cyan-500/10 text-brand-cyan font-semibold' 
                      : 'border-slate-800 bg-slate-950/20 hover:border-slate-700 text-slate-400'
                  }`}
                >
                  {t.name}
                </div>
              ))}
            </div>
          </div>

          {/* Font Size Selector */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono text-slate-400 uppercase flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-pink-400" />
              Font Size: {fontSize}px
            </label>
            <div className="flex items-center gap-4">
              <input 
                type="range" 
                min="10" 
                max="24" 
                value={fontSize}
                onChange={(e) => setFontSize(parseInt(e.target.value))}
                className="w-full accent-brand-cyan bg-slate-900 rounded-lg h-2"
              />
              <span className="text-xs font-mono text-slate-400">{fontSize}px</span>
            </div>
          </div>

          {/* Keyboard Shortcuts List */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono text-slate-400 uppercase flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5 text-brand-cyan" />
              IDE Keyboard Shortcuts
            </label>
            <div className="flex flex-col gap-1.5 bg-slate-950/60 border border-slate-900 p-3 rounded-lg max-h-[140px] overflow-y-auto">
              {shortcuts.map((sh, idx) => (
                <div key={idx} className="flex justify-between items-center text-[10px] font-mono border-b border-slate-900/40 pb-1 last:border-b-0 last:pb-0">
                  <span className="text-brand-violet font-semibold">{sh.keys}</span>
                  <span className="text-slate-500 text-right">{sh.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal footer */}
        <div className="flex justify-end pt-3 border-t border-slate-900/60 mt-2">
          <button 
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-mono transition cursor-pointer"
          >
            Apply Changes
          </button>
        </div>

      </div>
    </div>
  );
}
