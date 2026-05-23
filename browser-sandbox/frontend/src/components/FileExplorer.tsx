import React, { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { 
  Folder, FolderOpen, File, ChevronRight, ChevronDown, 
  Plus, FolderPlus, Trash2, Edit2, Check, X 
} from 'lucide-react';

interface FileNode {
  name: string;
  path: string;
  isFolder: boolean;
  children: Record<string, FileNode>;
}

export default function FileExplorer() {
  const { 
    currentProject, 
    activeFile, 
    openFileInTab, 
    createFileOrFolder, 
    deleteFileOrFolder, 
    renameFileOrFolder 
  } = useWorkspace();

  const [collapsedDirs, setCollapsedDirs] = useState<Record<string, boolean>>({});
  
  // Creation States
  const [creatingInPath, setCreatingInPath] = useState<{ parentPath: string; isFolder: boolean } | null>(null);
  const [newItemName, setNewItemName] = useState('');
  
  // Renaming States
  const [renamingPath, setRenamingPath] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  if (!currentProject) return null;

  // Convert flat files mapping object into a nested tree structure
  const buildTree = (): FileNode => {
    const root: FileNode = { name: 'Root', path: '', isFolder: true, children: {} };

    Object.entries(currentProject.files).forEach(([filePath, item]) => {
      const parts = filePath.split('/');
      let current = root;

      parts.forEach((part, index) => {
        const isLast = index === parts.length - 1;
        const currentPath = parts.slice(0, index + 1).join('/');

        if (!current.children[part]) {
          current.children[part] = {
            name: part,
            path: currentPath,
            isFolder: isLast ? item.isFolder : true,
            children: {}
          };
        }
        current = current.children[part];
      });
    });

    return root;
  };

  const tree = buildTree();

  const toggleCollapse = (path: string) => {
    setCollapsedDirs(prev => ({ ...prev, [path]: !prev[path] }));
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'html':
        return <File className="w-4 h-4 text-orange-500" />;
      case 'css':
        return <File className="w-4 h-4 text-cyan-400" />;
      case 'js':
        return <File className="w-4 h-4 text-yellow-400" />;
      case 'ts':
      case 'tsx':
        return <File className="w-4 h-4 text-violet-400" />;
      case 'json':
        return <File className="w-4 h-4 text-emerald-400" />;
      default:
        return <File className="w-4 h-4 text-slate-400" />;
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !creatingInPath) return;

    const parent = creatingInPath.parentPath;
    const fullPath = parent ? `${parent}/${newItemName.trim()}` : newItemName.trim();

    createFileOrFolder(fullPath, creatingInPath.isFolder);
    setNewItemName('');
    setCreatingInPath(null);
  };

  const handleRenameSubmit = (oldPath: string) => {
    if (!renameValue.trim() || renameValue === oldPath.split('/').pop()) {
      setRenamingPath(null);
      return;
    }

    const parts = oldPath.split('/');
    parts[parts.length - 1] = renameValue.trim();
    const newPath = parts.join('/');

    renameFileOrFolder(oldPath, newPath);
    setRenamingPath(null);
  };

  // Recursive Node Renderer Component
  const renderNode = (node: FileNode, depth = 0) => {
    if (node.path === 'Root') return null;

    const isCollapsed = collapsedDirs[node.path];
    const isSelected = activeFile === node.path;
    const isEditing = renamingPath === node.path;

    return (
      <div key={node.path} className="flex flex-col select-none">
        
        {/* Row Element */}
        <div 
          style={{ paddingLeft: `${depth * 10 + 6}px` }}
          onClick={() => {
            if (node.isFolder) {
              toggleCollapse(node.path);
            } else {
              openFileInTab(node.path);
            }
          }}
          className={`group flex items-center justify-between py-1.5 px-2 rounded-lg cursor-pointer transition ${
            isSelected 
              ? 'bg-slate-900 border border-slate-800 text-slate-100' 
              : 'hover:bg-slate-900/35 text-slate-400'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            {/* Chevron toggle */}
            {node.isFolder ? (
              <span className="text-slate-600">
                {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </span>
            ) : (
              <span className="w-3.5" />
            )}

            {/* Folder / File Icon */}
            {node.isFolder ? (
              isCollapsed ? <Folder className="w-4 h-4 text-brand-violet" /> : <FolderOpen className="w-4 h-4 text-brand-violet" />
            ) : (
              getFileIcon(node.name)
            )}

            {/* Title / Input Renamer */}
            {isEditing ? (
              <div 
                className="flex items-center gap-1 min-w-0" 
                onClick={(e) => e.stopPropagation()}
              >
                <input 
                  type="text" 
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  className="bg-slate-950/80 border border-slate-700 px-1 py-0.5 rounded text-xs font-mono text-slate-200 w-[100px] outline-none"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRenameSubmit(node.path);
                    if (e.key === 'Escape') setRenamingPath(null);
                  }}
                />
                <button 
                  onClick={() => handleRenameSubmit(node.path)}
                  className="text-emerald-400 hover:bg-slate-900 p-0.5 rounded"
                >
                  <Check className="w-3 h-3" />
                </button>
                <button 
                  onClick={() => setRenamingPath(null)}
                  className="text-rose-400 hover:bg-slate-900 p-0.5 rounded"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <span className="text-xs font-mono truncate">{node.name}</span>
            )}
          </div>

          {/* Quick Actions (only show on hover) */}
          <div 
            className="hidden group-hover:flex items-center gap-1 shrink-0 ml-2"
            onClick={(e) => e.stopPropagation()}
          >
            {node.isFolder && (
              <>
                <button 
                  onClick={() => {
                    setCollapsedDirs(prev => ({ ...prev, [node.path]: false }));
                    setCreatingInPath({ parentPath: node.path, isFolder: false });
                  }}
                  className="text-slate-500 hover:text-brand-cyan p-0.5 rounded"
                  title="New File"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <button 
                  onClick={() => {
                    setCollapsedDirs(prev => ({ ...prev, [node.path]: false }));
                    setCreatingInPath({ parentPath: node.path, isFolder: true });
                  }}
                  className="text-slate-500 hover:text-brand-violet p-0.5 rounded"
                  title="New Folder"
                >
                  <FolderPlus className="w-3 h-3" />
                </button>
              </>
            )}
            <button 
              onClick={() => {
                setRenamingPath(node.path);
                setRenameValue(node.name);
              }}
              className="text-slate-500 hover:text-brand-cyan p-0.5 rounded"
              title="Rename"
            >
              <Edit2 className="w-3 h-3" />
            </button>
            <button 
              onClick={() => {
                if (confirm(`Delete permanent item "${node.path}"?`)) {
                  deleteFileOrFolder(node.path);
                }
              }}
              className="text-slate-500 hover:text-rose-400 p-0.5 rounded"
              title="Delete"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>

        </div>

        {/* Recursive Children Block */}
        {node.isFolder && !isCollapsed && (
          <div className="flex flex-col">
            {/* Inline creation form inside node */}
            {creatingInPath?.parentPath === node.path && (
              <form 
                onSubmit={handleCreateSubmit}
                style={{ paddingLeft: `${(depth + 1) * 10 + 20}px` }}
                className="flex items-center gap-1.5 py-1"
                onClick={(e) => e.stopPropagation()}
              >
                {creatingInPath.isFolder ? <Folder className="w-3.5 h-3.5 text-brand-violet" /> : <File className="w-3.5 h-3.5 text-brand-cyan" />}
                <input 
                  type="text" 
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder={creatingInPath.isFolder ? "folder-name..." : "file.ts..."}
                  className="bg-slate-950 border border-slate-700 rounded px-1 py-0.5 text-[10px] font-mono text-slate-200 outline-none w-[110px]"
                  autoFocus
                  onBlur={() => {
                    setTimeout(() => {
                      if (!newItemName) setCreatingInPath(null);
                    }, 200);
                  }}
                />
              </form>
            )}

            {/* Map over child files and directories */}
            {Object.values(node.children)
              .sort((a, b) => {
                // folders first, then files alphabetically
                if (a.isFolder && !b.isFolder) return -1;
                if (!a.isFolder && b.isFolder) return 1;
                return a.name.localeCompare(b.name);
              })
              .map(child => renderNode(child, depth + 1))
            }
          </div>
        )}

      </div>
    );
  };

  // Top level folder items (outside directories)
  const rootChildren = Object.values(tree.children).sort((a, b) => {
    if (a.isFolder && !b.isFolder) return -1;
    if (!a.isFolder && b.isFolder) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <div className="flex flex-col gap-2 p-3 overflow-y-auto h-full text-slate-400 select-none">
      
      {/* File explorer top title bar */}
      <div className="flex justify-between items-center px-1 pb-2 border-b border-slate-900/60 shrink-0">
        <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-slate-500">Explorer Files</span>
        
        {/* Create root elements buttons */}
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setCreatingInPath({ parentPath: '', isFolder: false })}
            className="text-slate-500 hover:text-brand-cyan p-0.5 rounded hover:bg-slate-900"
            title="New File at Root"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button 
            onClick={() => setCreatingInPath({ parentPath: '', isFolder: true })}
            className="text-slate-500 hover:text-brand-violet p-0.5 rounded hover:bg-slate-900"
            title="New Folder at Root"
          >
            <FolderPlus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Explorer listings */}
      <div className="flex flex-col gap-0.5">
        {creatingInPath?.parentPath === '' && (
          <form 
            onSubmit={handleCreateSubmit}
            style={{ paddingLeft: '8px' }}
            className="flex items-center gap-1.5 py-1"
          >
            {creatingInPath.isFolder ? <Folder className="w-3.5 h-3.5 text-brand-violet" /> : <File className="w-3.5 h-3.5 text-brand-cyan" />}
            <input 
              type="text" 
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder={creatingInPath.isFolder ? "folder-name..." : "file.ts..."}
              className="bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-[10px] font-mono text-slate-200 outline-none w-[120px]"
              autoFocus
              onBlur={() => {
                setTimeout(() => {
                  if (!newItemName) setCreatingInPath(null);
                }, 200);
              }}
            />
          </form>
        )}

        {rootChildren.map(child => renderNode(child, 0))}
      </div>

    </div>
  );
}
