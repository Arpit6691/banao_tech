import React, { useState, useRef, useEffect } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { Cpu, Send, Sparkles, BookOpen, Bug, Flame } from 'lucide-react';

export default function AISidebar() {
  const { 
    aiMessages, 
    aiLoading, 
    triggerAIAction, 
    sendAIChat
  } = useWorkspace();

  const [inputMsg, setInputMsg] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat to bottom when message list changes
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages, aiLoading]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    sendAIChat(inputMsg);
    setInputMsg('');
  };

  return (
    <div className="flex flex-col bg-[#090c15] border-l border-slate-900 h-full overflow-hidden text-left text-xs text-slate-300 font-mono select-text">
      
      {/* Sidebar title */}
      <div className="flex justify-between items-center px-4 py-3.5 border-b border-slate-900 bg-slate-950/60 shrink-0">
        <span className="text-[10px] font-bold uppercase tracking-wider text-brand-cyan flex items-center gap-1.5 font-mono">
          <Cpu className="w-4 h-4 text-brand-violet animate-pulse" />
          AI Coding Assistant
        </span>
        <Sparkles className="w-3.5 h-3.5 text-pink-400" />
      </div>

      {/* Quick Action prompts */}
      <div className="p-3 border-b border-slate-900/60 bg-slate-950/20 shrink-0 flex flex-col gap-2">
        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Quick actions</span>
        <div className="grid grid-cols-2 gap-1.5 font-sans">
          <button 
            onClick={() => triggerAIAction('explain')}
            disabled={aiLoading}
            className="flex items-center gap-1.5 px-2 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-slate-300 hover:text-slate-100 transition text-[10px] text-left cursor-pointer"
          >
            <BookOpen className="w-3 h-3 text-cyan-400" />
            Explain Code
          </button>
          
          <button 
            onClick={() => triggerAIAction('fix')}
            disabled={aiLoading}
            className="flex items-center gap-1.5 px-2 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-slate-300 hover:text-slate-100 transition text-[10px] text-left cursor-pointer"
          >
            <Bug className="w-3 h-3 text-rose-400" />
            Fix Errors
          </button>

          <button 
            onClick={() => triggerAIAction('optimize')}
            disabled={aiLoading}
            className="flex items-center gap-1.5 px-2 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-slate-300 hover:text-slate-100 transition text-[10px] text-left cursor-pointer"
          >
            <Flame className="w-3 h-3 text-amber-400" />
            Optimize Code
          </button>

          <button 
            onClick={() => triggerAIAction('generate')}
            disabled={aiLoading}
            className="flex items-center gap-1.5 px-2 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-slate-300 hover:text-slate-100 transition text-[10px] text-left cursor-pointer"
          >
            <Cpu className="w-3 h-3 text-violet-400" />
            Create Component
          </button>
        </div>
      </div>

      {/* Messages Viewport */}
      <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4 min-h-0 select-text">
        {aiMessages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex flex-col gap-1 select-text ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            {/* Sender Label */}
            <span className="text-[9px] text-slate-500 uppercase tracking-widest select-none">
              {msg.sender === 'user' ? 'Developer' : 'Banao AI'}
            </span>
            
            {/* Message Bubble */}
            <div 
              className={`max-w-[85%] p-3 rounded-xl border text-[11px] leading-relaxed font-sans text-left whitespace-pre-wrap select-text ${
                msg.sender === 'user'
                  ? 'bg-slate-900 border-slate-800 text-slate-300 rounded-tr-none'
                  : 'bg-brand-violet/5 border-brand-violet/20 text-slate-200 rounded-tl-none shadow-md shadow-brand-violet/5'
              }`}
            >
              {/* Formatted code markdown display helper */}
              {msg.text.split('```').map((chunk, index) => {
                if (index % 2 === 1) {
                  // Inside code block, skip language name on first line
                  const lines = chunk.split('\n');
                  const code = lines.slice(1).join('\n');
                  return (
                    <pre key={index} className="bg-slate-950 p-2.5 rounded-lg border border-slate-900 text-[10px] font-mono my-2 overflow-x-auto text-cyan-400 select-text">
                      {code}
                    </pre>
                  );
                }
                return <span key={index} className="select-text">{chunk}</span>;
              })}
            </div>
          </div>
        ))}

        {/* Floating loading skeleton */}
        {aiLoading && (
          <div className="flex flex-col gap-1 items-start">
            <span className="text-[9px] text-slate-500 uppercase tracking-widest">Banao AI</span>
            <div className="p-3 bg-brand-violet/5 border border-brand-violet/20 rounded-xl rounded-tl-none w-[70%] flex flex-col gap-2">
              <div className="h-2 bg-slate-800 rounded animate-pulse w-full" />
              <div className="h-2 bg-slate-800 rounded animate-pulse w-[80%]" />
              <div className="h-2 bg-slate-800 rounded animate-pulse w-[60%]" />
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Chat bottom typing input panel */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-900 bg-slate-950/60 flex gap-2 shrink-0">
        <input 
          type="text" 
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          placeholder="Ask AI anything about the files..."
          disabled={aiLoading}
          className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-[11px] focus:outline-none focus:border-brand-cyan placeholder-slate-600"
        />
        <button 
          type="submit"
          disabled={aiLoading || !inputMsg.trim()}
          className="bg-brand-cyan disabled:bg-slate-800 hover:opacity-90 text-slate-950 disabled:text-slate-600 p-2 rounded-lg transition shrink-0 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5 font-bold" />
        </button>
      </form>

    </div>
  );
}
