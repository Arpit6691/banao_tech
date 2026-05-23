import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Code, Cpu, Zap, Users, Play, Globe, Shield, ArrowRight } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export default function LandingPage() {
  const { setView } = useWorkspace();
  const [typedText, setTypedText] = useState('');
  const codeString = `import React from 'react';\n\nexport default function App() {\n  return (\n    <div className="futuristic-box">\n      <h1>Banao Cloud Sandbox</h1>\n      <p>Instant cloud compilation active...</p>\n    </div>\n  );\n}`;

  // Typing emulation effect
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setTypedText(codeString.slice(0, index));
      index++;
      if (index > codeString.length) {
        setTimeout(() => { index = 0; }, 3000); // Pause before loop restart
      }
    }, 45);
    return () => clearInterval(interval);
  }, []);

  const features = [
    { icon: <Zap className="text-cyan-400 w-6 h-6" />, title: 'Instant Execution', desc: 'Run React, Node, or HTML/JS environments dynamically inside sandboxed browser contexts.' },
    { icon: <Users className="text-violet-400 w-6 h-6" />, title: 'Real-Time Sync', desc: 'Collaborate live with keystroke and cursor positioning broadcasted immediately using Socket.io.' },
    { icon: <Code className="text-blue-400 w-6 h-6" />, title: 'Monaco Editor Powered', desc: 'Code with rich autocompletion, map search, lint diagnostics, and custom themes.' },
    { icon: <Cpu className="text-pink-400 w-6 h-6" />, title: 'AI Assistant Sidebar', desc: 'Explain blocks, fix compile errors, optimize code structures, and generate code templates instantly.' }
  ];

  return (
    <div className="min-height-screen bg-[#070a13] grid-bg relative overflow-hidden flex flex-col">
      {/* Decorative Radial Glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-cyan-600/10 blur-[120px] pointer-events-none" />

      {/* Navigation Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-4 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-brand-violet to-brand-cyan flex items-center justify-center neon-glow-cyan">
            <Terminal className="text-slate-900 w-5 h-5 font-bold" />
          </div>
          <span className="text-lg font-bold tracking-wider font-mono text-slate-100 uppercase">
            Banao <span className="text-brand-cyan">Sandbox</span>
          </span>
        </div>
        <button 
          onClick={() => setView('dashboard')}
          className="glass-panel text-sm text-slate-200 border border-slate-800 hover:border-brand-cyan px-5 py-2.5 rounded-lg transition duration-200"
        >
          Enter Platform
        </button>
      </header>

      {/* Hero Section */}
      <main className="flex-grow flex flex-col justify-center max-w-7xl mx-auto px-6 py-12 lg:py-20 z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column Text */}
          <div className="lg:col-span-7 flex flex-col gap-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/60 border border-brand-violet/30 w-fit">
              <span className="w-2 h-2 rounded-full bg-brand-violet animate-pulse" />
              <span className="text-xs font-mono text-violet-300">Developer Assessments & Cloud IDE</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-100 leading-[1.1]">
              Futuristic Browser <br />
              <span className="animated-gradient-text">Coding Sandbox</span>
            </h1>

            <p className="text-lg text-slate-400 max-w-xl">
              Write, compile, test, and share code in real-time. Equipped with Monaco Editor, Live Browser Previews, Socket Collaboration, and AI assistant models.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <button 
                onClick={() => setView('dashboard')}
                className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-brand-violet to-brand-cyan text-slate-950 font-bold text-base hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-brand-violet/20 hover:shadow-brand-cyan/35 cursor-pointer"
              >
                Start Coding Instantly
                <ArrowRight className="w-5 h-5" />
              </button>
              <a 
                href="#features" 
                className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl glass-panel border border-slate-800 text-slate-300 font-semibold hover:bg-slate-900/30 transition-all"
              >
                Learn Features
              </a>
            </div>

            {/* Micro Stats */}
            <div className="flex gap-8 mt-6 pt-6 border-t border-slate-900">
              <div>
                <p className="text-2xl font-bold font-mono text-slate-200">100ms</p>
                <p className="text-xs text-slate-500">Live Cold Start</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-mono text-slate-200">Express/React</p>
                <p className="text-xs text-slate-500">Full Template Stack</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-mono text-slate-200">Socket.io</p>
                <p className="text-xs text-slate-500">Co-Typing Latency Sync</p>
              </div>
            </div>
          </div>

          {/* Right Column Code Mockup */}
          <div className="lg:col-span-5 relative">
            {/* Ambient Backlight */}
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-violet/10 to-brand-cyan/10 rounded-2xl filter blur-xl pointer-events-none" />

            <div className="glass-panel border-slate-800 rounded-2xl overflow-hidden shadow-2xl relative border-glowing">
              {/* Fake Window Header */}
              <div className="bg-slate-950/80 px-4 py-3 flex justify-between items-center border-b border-slate-900">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <div className="text-xs font-mono text-slate-500 flex items-center gap-1.5">
                  <Code className="w-3 h-3 text-cyan-400" />
                  App.tsx - Banao Editor
                </div>
                <div className="w-12" /> {/* spacer */}
              </div>

              {/* Typing Code body */}
              <div className="p-5 font-mono text-sm text-left h-[250px] overflow-hidden bg-slate-950/40 relative">
                <pre className="text-slate-300 whitespace-pre-wrap">
                  {typedText}
                  <span className="w-2 h-4 ml-1 inline-block bg-brand-cyan animate-pulse" />
                </pre>
              </div>

              {/* Console preview banner */}
              <div className="bg-slate-950/80 px-5 py-3 border-t border-slate-900/60 flex items-center justify-between text-xs font-mono text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-cyan animate-ping" />
                  <span>Sandbox Preview Active: http://localhost:3000</span>
                </div>
                <span className="text-brand-violet font-semibold uppercase">React v19</span>
              </div>
            </div>
            
            {/* Absolute badge */}
            <div className="absolute bottom-[-15px] left-[-15px] glass-panel border-slate-800 p-3 rounded-xl shadow-lg flex items-center gap-2 text-xs font-semibold text-brand-cyan">
              <Play className="w-4 h-4 text-emerald-400 animate-pulse" />
              Live HMR Preview Compiled
            </div>
          </div>

        </div>
      </main>

      {/* Feature Section Grid */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-6 w-full border-t border-slate-900/60">
        <div className="text-center max-w-3xl mx-auto mb-16 flex flex-col gap-4">
          <span className="text-brand-cyan font-mono text-sm uppercase tracking-widest font-bold">Comprehensive Toolkit</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-200">Everything needed for live engineering assessments</h2>
          <p className="text-slate-400">
            A production-ready combination of rich file explorer structures, realtime editor synchronizers, preview compilers, and smart diagnostic features.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, idx) => (
            <div key={idx} className="glass-panel border-slate-800 p-6 rounded-2xl text-left flex flex-col gap-4 glass-panel-hover">
              <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl w-fit">
                {feat.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-200 font-mono">{feat.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full py-8 border-t border-slate-950 mt-auto bg-slate-950/40 text-center text-xs font-mono text-slate-500 z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>© {new Date().getFullYear()} Banao Cloud Sandbox IDE. All Rights Reserved.</div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-brand-cyan transition">Terms</a>
            <a href="#" className="hover:text-brand-cyan transition">Privacy</a>
            <a href="#" className="hover:text-brand-cyan transition">Docs</a>
            <a href="#" className="hover:text-brand-cyan transition">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
