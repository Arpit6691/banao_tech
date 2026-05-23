import React, { useState, useEffect, useRef } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { RotateCw, Smartphone, Monitor, ShieldAlert, Send } from 'lucide-react';

export default function PreviewPanel() {
  const { currentProject, previewTrigger, addTerminalLog } = useWorkspace();
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'mobile'>('desktop');
  const [compiling, setCompiling] = useState(false);
  const [srcDoc, setSrcDoc] = useState('');
  const [backendUrlInput, setBackendUrlInput] = useState('/api/users');
  const [backendResponse, setBackendResponse] = useState<any>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Compile code files into srcDoc
  const compileSandbox = () => {
    if (!currentProject) return;
    setCompiling(true);

    const files = currentProject.files;

    try {
      if (currentProject.template === 'html') {
        // Vanilla HTML + CSS + JS compile
        let html = files['index.html']?.content || '<h1>No index.html</h1>';
        const css = files['style.css']?.content || '';
        const js = files['script.js']?.content || '';

        // Inject Console logger message bridge to talk to parent terminal
        const loggerBridge = `
          <script>
            (function() {
              const _log = console.log;
              const _error = console.error;
              console.log = function(...args) {
                _log.apply(console, args);
                window.parent.postMessage({ type: 'CONSOLE_LOG', text: args.join(' ') }, '*');
              };
              console.error = function(...args) {
                _error.apply(console, args);
                window.parent.postMessage({ type: 'CONSOLE_ERROR', text: args.join(' ') }, '*');
              };
              window.onerror = function(message, source, lineno, colno, error) {
                window.parent.postMessage({ type: 'CONSOLE_ERROR', text: message + ' (Line ' + lineno + ')' }, '*');
              };
            })();
          </script>
        `;

        // Inject script and style tag
        html = html.replace('<head>', `<head>\n${loggerBridge}\n<style>${css}</style>`);
        
        // Remove script src reference or insert js before body end
        if (html.includes('</body>')) {
          html = html.replace('</body>', `<script>${js}</script>\n</body>`);
        } else {
          html += `<script>${js}</script>`;
        }

        setSrcDoc(html);
      } else if (currentProject.template === 'react') {
        // Compile React on the fly using Babel Standalone inside the iframe
        const appTsx = files['src/App.tsx']?.content || '';
        const mainTsx = files['src/main.tsx']?.content || '';
        const indexHtml = files['index.html']?.content || '<div id="root"></div>';

        // Extract body elements
        const bodyMatch = indexHtml.match(/<body>([\s\S]*?)<\/body>/);
        const bodyContent = bodyMatch ? bodyMatch[1] : '<div id="root"></div>';

        // Build composite document
        const compositeDoc = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8" />
            <title>React Preview</title>
            <!-- React UMD libraries -->
            <script src="https://unpkg.com/react@19/umd/react.development.js" crossorigin></script>
            <script src="https://unpkg.com/react-dom@19/umd/react-dom.development.js" crossorigin></script>
            <!-- Babel Standalone compiler -->
            <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
            
            <style>
              body { background-color: #0c101c; color: #fff; margin: 0; padding: 0; }
            </style>
            
            <!-- Bridge logs to host application terminal -->
            <script>
              (function() {
                const _log = console.log;
                const _error = console.error;
                console.log = function(...args) {
                  _log.apply(console, args);
                  window.parent.postMessage({ type: 'CONSOLE_LOG', text: args.join(' ') }, '*');
                };
                console.error = function(...args) {
                  _error.apply(console, args);
                  window.parent.postMessage({ type: 'CONSOLE_ERROR', text: args.join(' ') }, '*');
                };
                window.onerror = function(message, source, lineno, colno, error) {
                  window.parent.postMessage({ type: 'CONSOLE_ERROR', text: message + ' (Line ' + lineno + ')' }, '*');
                };
              })();
            </script>
          </head>
          <body>
            ${bodyContent}

            <!-- Inject virtual code modules -->
            <script type="text/babel">
              // App.tsx Module mock
              ${appTsx.replace('export default function App', 'function App').replace('import React', '// import React')}
              window.App = App;
            </script>
            
            <script type="text/babel">
              // main.tsx entry point compile
              ${mainTsx.replace('import App from \'./App\'', '// App loaded from global').replace('import React', '// import React')}
            </script>
          </body>
          </html>
        `;

        setSrcDoc(compositeDoc);
      } else {
        // Express project / Node project - set dummy view representing API router client
        setSrcDoc('');
        setBackendResponse({ status: 'ready', instruction: 'Submit endpoint query below to fetch backend JSON response.' });
      }
    } catch (err: any) {
      console.error('Compiler Error:', err);
      addTerminalLog(`❌ Preview compiler exception: ${err.message}`, 'error');
    } finally {
      setTimeout(() => setCompiling(false), 500);
    }
  };

  useEffect(() => {
    compileSandbox();
  }, [previewTrigger, currentProject?.template]);

  // Hook listener for console bridge messages from inside the iframe
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === 'CONSOLE_LOG') {
        addTerminalLog(e.data.text, 'log');
      } else if (e.data && e.data.type === 'CONSOLE_ERROR') {
        addTerminalLog(e.data.text, 'error');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleRefresh = () => {
    compileSandbox();
    addTerminalLog('♻️ Resetting sandbox preview compiler...', 'info');
  };

  const handleSendBackendRequest = () => {
    if (!currentProject) return;
    
    // Simulate express backend endpoint routers
    addTerminalLog(`GET ${backendUrlInput}`, 'input');
    
    setTimeout(() => {
      const code = currentProject.files['index.js']?.content || '';
      
      if (backendUrlInput === '/' || backendUrlInput === '') {
        setBackendResponse({
          status: 'online',
          platform: 'Sandbox API Engine',
          uptime: 148.24,
          documentation: '/api/users'
        });
        addTerminalLog('Response code: 200 OK', 'success');
      } else if (backendUrlInput === '/api/users') {
        // Extract users database from code block if possible, or return mocks
        setBackendResponse([
          { id: 1, name: 'Alice Smith', role: 'Software Architect' },
          { id: 2, name: 'Bob Jones', role: 'Full Stack Engineer' }
        ]);
        addTerminalLog('Response code: 200 OK', 'success');
      } else {
        setBackendResponse({
          error: '404 Not Found',
          message: `Endpoint '${backendUrlInput}' is not bound inside Express router index.js.`
        });
        addTerminalLog(`Response code: 404 Not Found`, 'error');
      }
    }, 400);
  };

  if (!currentProject) return null;

  return (
    <div className="flex flex-col h-full bg-[#0d111c] border-l border-slate-900 overflow-hidden">
      
      {/* Top Navbar Actions */}
      <div className="flex justify-between items-center px-4 py-2 border-b border-slate-900 bg-slate-950/60 shrink-0">
        <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${compiling ? 'bg-amber-500 animate-spin' : 'bg-emerald-500'}`} />
          {currentProject.template === 'express' ? 'API Endpoint client' : 'Web Sandbox Preview'}
        </span>

        {/* Action icons */}
        <div className="flex items-center gap-3">
          {currentProject.template !== 'express' && (
            <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 p-0.5 rounded-lg">
              <button 
                onClick={() => setDeviceMode('desktop')}
                className={`p-1 rounded ${deviceMode === 'desktop' ? 'bg-slate-900 text-brand-cyan' : 'text-slate-500 hover:text-slate-300'}`}
                title="Desktop View"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => setDeviceMode('mobile')}
                className={`p-1 rounded ${deviceMode === 'mobile' ? 'bg-slate-900 text-brand-cyan' : 'text-slate-500 hover:text-slate-300'}`}
                title="Mobile View"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button 
            onClick={handleRefresh}
            className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 transition"
            title="Refresh Preview"
          >
            <RotateCw className={`w-3.5 h-3.5 ${compiling ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Compiler Rendering Viewport container */}
      <div className="flex-1 p-4 flex items-center justify-center bg-[#070a13] relative overflow-hidden min-h-0">
        
        {currentProject.template === 'express' ? (
          /* Backend API client View */
          <div className="w-full h-full flex flex-col gap-4 text-left font-mono text-xs text-slate-300 select-text max-w-lg mx-auto">
            <div className="glass-panel border-slate-800 p-4 rounded-xl flex flex-col gap-3">
              <h3 className="text-xs font-bold text-brand-cyan flex items-center gap-1.5 uppercase font-mono">
                <Send className="w-3.5 h-3.5" />
                API Request Client Emulator
              </h3>
              <div className="flex gap-2">
                <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold px-2 py-1.5 rounded text-[10px]">
                  GET
                </span>
                <input 
                  type="text" 
                  value={backendUrlInput}
                  onChange={(e) => setBackendUrlInput(e.target.value)}
                  placeholder="/api/users"
                  className="flex-1 bg-slate-950/80 border border-slate-800 rounded px-3 py-1 text-slate-200 focus:outline-none focus:border-brand-cyan"
                />
                <button 
                  onClick={handleSendBackendRequest}
                  className="bg-brand-cyan hover:bg-brand-cyan/90 text-slate-950 font-bold px-4 py-1.5 rounded transition cursor-pointer"
                >
                  Send
                </button>
              </div>
            </div>

            <div className="flex-grow glass-panel border-slate-800 p-4 rounded-xl flex flex-col min-h-0">
              <h4 className="text-[10px] text-slate-500 uppercase pb-2 border-b border-slate-900 shrink-0 font-bold tracking-wider">
                JSON Response Output
              </h4>
              <pre className="flex-1 overflow-auto pt-3 text-[11px] text-slate-400 select-text font-mono leading-relaxed">
                {backendResponse ? JSON.stringify(backendResponse, null, 2) : '// No response submitted.'}
              </pre>
            </div>
          </div>
        ) : (
          /* Web Sandbox iframe */
          <div 
            className={`transition-all duration-300 bg-white rounded-lg overflow-hidden shadow-2xl relative ${
              deviceMode === 'mobile' 
                ? 'w-[320px] h-[480px] border-8 border-slate-850 rounded-[24px] ring-4 ring-slate-900' 
                : 'w-full h-full'
            }`}
          >
            {compiling && (
              <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center gap-2.5 z-20">
                <div className="w-8 h-8 border-2 border-brand-cyan border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-mono text-slate-400">Compiling sandbox modules...</span>
              </div>
            )}

            {srcDoc ? (
              <iframe 
                ref={iframeRef}
                srcDoc={srcDoc}
                title="Sandbox Workspace Preview"
                sandbox="allow-scripts allow-same-origin allow-modals"
                className="w-full h-full border-none bg-transparent"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-600 gap-2">
                <ShieldAlert className="w-10 h-10 text-slate-700" />
                <span className="text-xs font-mono">Sandbox offline. Press Run.</span>
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
