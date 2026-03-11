import React, { useState, useEffect } from 'react';
import { NodeData, VerificationStatus, Priority, NodeType } from '@/types';
import Markdown from 'react-markdown';
import { X, Calendar, Link as LinkIcon, Activity, Target, FileText, Trash2, Split, Plus, Clock, ArrowUpFromLine, Lightbulb, Flag } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface NodeDetailsPanelProps {
  data: NodeData | null;
  relatedNodes?: {
    incoming: NodeData[];
    outgoing: NodeData[];
  };
  onClose: () => void;
  isOpen: boolean;
  onDelete?: () => void;
  onSelectNode?: (nodeId: string) => void;
  onDecompose?: (nodeId: string) => void;
  onUpdate?: (nodeId: string, data: Partial<NodeData>) => void;
  onAddLinkedNode?: (sourceId: string, type?: NodeType) => void;
  onLinkNode?: (sourceId: string, targetId: string) => void;
  availableMechanisms?: { id: string; label: string }[];
  allNodes?: { id: string; label: string; type: NodeType }[];
}

export function NodeDetailsPanel({ 
  data, 
  relatedNodes, 
  onClose, 
  isOpen, 
  onDelete, 
  onSelectNode, 
  onDecompose, 
  onUpdate, 
  onAddLinkedNode,
  onLinkNode,
  availableMechanisms = [],
  allNodes = []
}: NodeDetailsPanelProps) {
  const [localData, setLocalData] = useState<NodeData | null>(null);
  const [linkTargetId, setLinkTargetId] = useState<string>('');
  const [linkSourceId, setLinkSourceId] = useState<string>('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskText, setEditingTaskText] = useState<string>('');

  useEffect(() => {
    setLocalData(data);
  }, [data]);

  useEffect(() => {
    setLinkTargetId('');
    setLinkSourceId('');
    setEditingTaskId(null);
    setEditingTaskText('');
  }, [(data as any)?.id]);

  if (!data || !localData) return null;

  const handleUpdate = (field: keyof NodeData, value: any) => {
    if (!localData) return;
    
    const newData = { ...localData, [field]: value };
    setLocalData(newData);
    
    if (onUpdate && (data as any).id) {
      onUpdate((data as any).id, { [field]: value });
    }
  };

  const handleSaveTaskText = (taskId: string) => {
    if (!editingTaskText.trim()) return;
    const newTasks = (localData.tasks || []).map(t => 
      t.id === taskId ? { ...t, text: editingTaskText.trim() } : t
    );
    handleUpdate('tasks', newTasks);
    setEditingTaskId(null);
  };

  const sortedTasks = [...(localData.tasks || [])].sort((a, b) => {
    if (a.completed === b.completed) return 0;
    return a.completed ? 1 : -1;
  });

  return (
    <div className={cn(
      "fixed right-0 top-0 h-full w-[400px] bg-white border-l border-slate-200 shadow-xl transform transition-transform duration-300 z-50 overflow-y-auto",
      isOpen ? "translate-x-0" : "translate-x-full"
    )}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className={cn(
              "px-2 py-1 rounded-md text-xs font-medium uppercase tracking-wider",
              data.type === 'material' && "bg-purple-100 text-purple-700",
              data.type === 'phenomenon' && "bg-amber-100 text-amber-700",
              data.type === 'hypothesis' && "bg-sky-100 text-sky-700",
              data.type === 'variable' && "bg-pink-100 text-pink-700",
              data.type === 'mechanism' && "bg-indigo-100 text-indigo-700",
              data.type === 'literature' && "bg-teal-100 text-teal-700",
            )}>
              {data.type}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => handleUpdate('isFlagged', !localData.isFlagged)}
              className={cn(
                "p-2 rounded-full transition-colors",
                localData.isFlagged 
                  ? "bg-amber-100 text-amber-600 hover:bg-amber-200" 
                  : "hover:bg-amber-50 text-slate-400 hover:text-amber-600"
              )}
              title={localData.isFlagged ? "Remove Flag" : "Flag Node"}
            >
              <Flag className={cn("w-5 h-5", localData.isFlagged && "fill-current")} />
            </button>
            {data.type === 'variable' && data.status !== 'decomposed' && onDecompose && (
              <button 
                onClick={() => onDecompose((data as any).id)}
                className="p-2 hover:bg-pink-50 text-slate-400 hover:text-pink-600 rounded-full transition-colors"
                title="Decompose Variable"
              >
                <Split className="w-5 h-5" />
              </button>
            )}
            {onDelete && (
              <button 
                onClick={onDelete}
                className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-full transition-colors"
                title="Delete Node"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {/* Label & Description */}
          <div className="space-y-2">
            <input
              type="text"
              value={localData.label}
              onChange={(e) => handleUpdate('label', e.target.value)}
              className="w-full text-2xl font-bold text-slate-900 border-none focus:ring-0 p-0 bg-transparent placeholder-slate-400"
              placeholder="Node Label"
            />
            <textarea
              value={localData.description || ''}
              onChange={(e) => handleUpdate('description', e.target.value)}
              className="w-full text-slate-600 text-sm border-none focus:ring-0 p-0 bg-transparent resize-none placeholder-slate-400"
              placeholder="Add a description..."
              rows={2}
            />
            <div className="flex items-center gap-3 pt-2">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider w-16">Opacity</span>
              <input
                type="range"
                min="10"
                max="100"
                value={localData.opacity !== undefined ? localData.opacity : 100}
                onChange={(e) => handleUpdate('opacity', parseInt(e.target.value, 10))}
                className="flex-1 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <span className="text-xs text-slate-500 w-8 text-right">
                {localData.opacity !== undefined ? localData.opacity : 100}%
              </span>
            </div>
          </div>

          {/* Timestamps */}
          <div className="flex flex-col gap-1 text-xs text-slate-400 border-t border-b border-slate-100 py-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-3 h-3" />
              <span>Created: {format(new Date(data.createdAt), 'MMM d, yyyy HH:mm')}</span>
            </div>
            {data.type === 'hypothesis' && (
              <div className="flex items-center gap-2">
                <Clock className="w-3 h-3" />
                <span>Verified: {data.verificationTime ? format(new Date(data.verificationTime), 'MMM d, yyyy HH:mm') : 'Not yet verified'}</span>
              </div>
            )}
          </div>

          {/* Hypothesis Specific Fields */}
          {data.type === 'hypothesis' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="text-xs text-slate-500 uppercase block mb-1">Status</span>
                  <select
                    value={localData.status || 'pending'}
                    onChange={(e) => {
                      const newStatus = e.target.value as VerificationStatus;
                      handleUpdate('status', newStatus);
                      if (newStatus === 'success' || newStatus === 'failure') {
                        handleUpdate('verificationTime', new Date().toISOString());
                      }
                    }}
                    className={cn(
                      "w-full bg-transparent border-none p-0 text-sm font-medium focus:ring-0 cursor-pointer",
                      localData.status === 'success' && "text-emerald-600",
                      localData.status === 'failure' && "text-red-600",
                      localData.status === 'in-progress' && "text-blue-600",
                      localData.status === 'pending' && "text-slate-600",
                    )}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="success">Success</option>
                    <option value="failure">Failure</option>
                  </select>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="text-xs text-slate-500 uppercase block mb-1">Priority</span>
                  <select
                    value={localData.priority || 'medium'}
                    onChange={(e) => handleUpdate('priority', e.target.value as Priority)}
                    className={cn(
                      "w-full bg-transparent border-none p-0 text-sm font-medium focus:ring-0 cursor-pointer",
                      localData.priority === 'critical' && "text-red-600 font-bold",
                      localData.priority === 'high' && "text-orange-600",
                      localData.priority === 'medium' && "text-yellow-600",
                      localData.priority === 'low' && "text-blue-600",
                    )}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-2">
                  <Activity className="w-3 h-3" /> Mechanism
                </h3>
                <div className="flex gap-2 items-center">
                  <select
                    value={localData.mechanismId || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'new') {
                        if (onAddLinkedNode) {
                           onAddLinkedNode((data as any).id, 'mechanism');
                        }
                      } else {
                        handleUpdate('mechanismId', val);
                        const mech = availableMechanisms.find(m => m.id === val);
                        if (mech) handleUpdate('mechanism', mech.label);
                      }
                    }}
                    className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-sm focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">Select Mechanism...</option>
                    {availableMechanisms.map(m => (
                      <option key={m.id} value={m.id}>{m.label}</option>
                    ))}
                    <option value="new">+ Create New Mechanism</option>
                  </select>
                </div>
                {!localData.mechanismId && (
                  <input
                    type="text"
                    value={localData.mechanism || ''}
                    onChange={(e) => handleUpdate('mechanism', e.target.value)}
                    className="w-full mt-2 bg-transparent border-b border-slate-200 text-sm py-1 focus:outline-none focus:border-indigo-500 placeholder-slate-400"
                    placeholder="Or type mechanism name..."
                  />
                )}
              </div>

              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-2">
                  <Target className="w-3 h-3" /> Target / Goal
                </h3>
                <input
                  type="text"
                  value={localData.target || ''}
                  onChange={(e) => handleUpdate('target', e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-sm focus:ring-0 placeholder-slate-400"
                  placeholder="Define the target..."
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">Result</h3>
                <textarea
                  value={localData.result || ''}
                  onChange={(e) => handleUpdate('result', e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-sm focus:ring-0 resize-none placeholder-slate-400"
                  placeholder="Record the result..."
                  rows={2}
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">Conclusion</h3>
                <textarea
                  value={localData.conclusion || ''}
                  onChange={(e) => handleUpdate('conclusion', e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-sm focus:ring-0 resize-none placeholder-slate-400"
                  placeholder="Draw a conclusion..."
                  rows={2}
                />
              </div>
            </div>
          )}

          {/* Reason Specific Fields */}
          {data.type === 'reason' && (
            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-2">
                  <Activity className="w-3 h-3" /> Current Activity
                </h3>
                <input
                  type="text"
                  value={localData.currentActivity || ''}
                  onChange={(e) => handleUpdate('currentActivity', e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-sm focus:ring-0 placeholder-slate-400"
                  placeholder="What are you working on?"
                />
              </div>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-2">
                  <Target className="w-3 h-3" /> Jump Reason
                </h3>
                <input
                  type="text"
                  value={localData.jumpReason || ''}
                  onChange={(e) => handleUpdate('jumpReason', e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-sm focus:ring-0 placeholder-slate-400"
                  placeholder="Why are you switching context?"
                />
              </div>
              <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                <h3 className="text-xs font-semibold text-red-700 uppercase mb-2 flex items-center gap-2">
                  <Activity className="w-3 h-3" /> Alert / Warning
                </h3>
                <input
                  type="text"
                  value={localData.alert || ''}
                  onChange={(e) => handleUpdate('alert', e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-sm focus:ring-0 placeholder-red-300 text-red-900"
                  placeholder="Any warnings?"
                />
              </div>
            </div>
          )}

          {/* Material Specifics */}
          {data.type === 'material' && (
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-2">
                <Activity className="w-3 h-3" /> Quantity/Specs
              </h3>
              <input
                type="text"
                value={localData.quantity || ''}
                onChange={(e) => handleUpdate('quantity', e.target.value)}
                className="w-full bg-transparent border-none p-0 text-sm focus:ring-0 placeholder-slate-400"
                placeholder="e.g., 500ml"
              />
            </div>
          )}

          {/* Phenomenon Specifics */}
          {data.type === 'phenomenon' && (
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-2">
                <LinkIcon className="w-3 h-3" /> Source
              </h3>
              <input
                type="text"
                value={localData.source || ''}
                onChange={(e) => handleUpdate('source', e.target.value)}
                className="w-full bg-transparent border-none p-0 text-sm focus:ring-0 placeholder-slate-400"
                placeholder="e.g., Experiment A-1"
              />
            </div>
          )}

          {/* Literature Specifics */}
          {data.type === 'literature' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">Author</h3>
                  <input
                    type="text"
                    value={localData.author || ''}
                    onChange={(e) => handleUpdate('author', e.target.value)}
                    className="w-full bg-transparent border-none p-0 text-sm focus:ring-0 placeholder-slate-400"
                    placeholder="e.g., Smith et al."
                  />
                </div>
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">Year</h3>
                  <input
                    type="text"
                    value={localData.year || ''}
                    onChange={(e) => handleUpdate('year', e.target.value)}
                    className="w-full bg-transparent border-none p-0 text-sm focus:ring-0 placeholder-slate-400"
                    placeholder="e.g., 2023"
                  />
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-2">
                  <LinkIcon className="w-3 h-3" /> Citation / Journal
                </h3>
                <input
                  type="text"
                  value={localData.citation || ''}
                  onChange={(e) => handleUpdate('citation', e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-sm focus:ring-0 placeholder-slate-400"
                  placeholder="e.g., Nature 590, 123-126"
                />
              </div>
              <div className="bg-teal-50 p-4 rounded-lg border border-teal-100">
                <h3 className="text-xs font-semibold text-teal-700 uppercase mb-2 flex items-center gap-2">
                  <Lightbulb className="w-3 h-3" /> Key Insights
                </h3>
                <textarea
                  value={localData.keyInsights || ''}
                  onChange={(e) => handleUpdate('keyInsights', e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-sm focus:ring-0 placeholder-teal-300 text-teal-900 resize-none"
                  placeholder="What did you learn from this?"
                  rows={3}
                />
              </div>
            </div>
          )}

          {/* Tasks Section */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4" /> Tasks
            </h3>
            
            <div className="space-y-2 mb-4">
              {sortedTasks.map(task => (
                <div key={task.id} className="flex items-start gap-2 group">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => {
                      const newTasks = (localData.tasks || []).map(t => 
                        t.id === task.id ? { ...t, completed: !t.completed } : t
                      );
                      handleUpdate('tasks', newTasks);
                    }}
                    className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                  {editingTaskId === task.id ? (
                    <input
                      autoFocus
                      type="text"
                      value={editingTaskText}
                      onChange={(e) => setEditingTaskText(e.target.value)}
                      onBlur={() => handleSaveTaskText(task.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleSaveTaskText(task.id);
                        } else if (e.key === 'Escape') {
                          setEditingTaskId(null);
                        }
                      }}
                      className="flex-1 text-sm border-b border-indigo-300 bg-transparent focus:outline-none focus:border-indigo-500 px-1 py-0"
                    />
                  ) : (
                    <span 
                      onClick={() => {
                        setEditingTaskId(task.id);
                        setEditingTaskText(task.text);
                      }}
                      className={cn(
                        "flex-1 text-sm text-slate-700 break-words cursor-text hover:bg-slate-50 rounded px-1 transition-colors", 
                        task.completed && "line-through text-slate-400"
                      )}
                    >
                      {task.text}
                    </span>
                  )}
                  <button 
                    onClick={() => {
                      const newTasks = (localData.tasks || []).map(t => 
                        t.id === task.id ? { ...t, syncedToGlobal: !t.syncedToGlobal } : t
                      );
                      handleUpdate('tasks', newTasks);
                    }}
                    className={cn(
                      "opacity-0 group-hover:opacity-100 transition-opacity p-1",
                      task.syncedToGlobal ? "text-indigo-500 opacity-100" : "text-slate-300 hover:text-indigo-500"
                    )}
                    title={task.syncedToGlobal ? "Synced to Global To-Do" : "Sync to Global To-Do"}
                  >
                    <ArrowUpFromLine className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => {
                      const newTasks = (localData.tasks || []).filter(t => t.id !== task.id);
                      handleUpdate('tasks', newTasks);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-all"
                    title="Delete task"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {sortedTasks.length === 0 && (
                <div className="text-xs text-slate-400 italic">No tasks yet.</div>
              )}
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                const input = (e.target as any).taskInput;
                const text = input.value.trim();
                if (text) {
                  const newTasks = [...(localData.tasks || []), { id: crypto.randomUUID(), text, completed: false }];
                  handleUpdate('tasks', newTasks);
                  input.value = '';
                }
              }}
              className="flex gap-2"
            >
              <input
                name="taskInput"
                type="text"
                placeholder="Add a new task..."
                className="flex-1 text-sm border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-indigo-50 text-indigo-600 rounded-md hover:bg-indigo-100 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Markdown Content */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4" /> Notes & Documentation
            </h3>
            <textarea
              value={localData.markdownContent || ''}
              onChange={(e) => handleUpdate('markdownContent', e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 min-h-[150px] font-mono mb-4"
              placeholder="Enter markdown notes..."
            />
            {localData.markdownContent && (
              <div className="prose prose-sm prose-slate max-w-none bg-slate-50 p-4 rounded-lg">
                <Markdown>{localData.markdownContent}</Markdown>
              </div>
            )}
          </div>
        </div>

        {/* Related Nodes Section */}
        {relatedNodes && (
          <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-1 gap-4">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">Caused By / Inputs</h3>
              <div className="space-y-2 mb-3">
                {relatedNodes.incoming.map((node: any) => (
                  <button
                    key={node.id}
                    onClick={() => onSelectNode?.(node.id)}
                    className="w-full text-left p-2 bg-white rounded border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all flex items-center gap-2"
                  >
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      node.type === 'material' && "bg-purple-500",
                      node.type === 'phenomenon' && "bg-amber-500",
                      node.type === 'hypothesis' && "bg-sky-500",
                      node.type === 'mechanism' && "bg-indigo-500",
                    )} />
                    <span className="text-sm font-medium text-slate-700 truncate">{node.label}</span>
                  </button>
                ))}
              </div>
              
              {/* Link existing node as source */}
              <div className="flex gap-2">
                <select
                  value={linkSourceId}
                  onChange={(e) => setLinkSourceId(e.target.value)}
                  className="flex-1 text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Link existing node...</option>
                  {allNodes
                    .filter(n => n.id !== (data as any).id && !relatedNodes.incoming.some((inc: any) => inc.id === n.id))
                    .map(n => (
                      <option key={n.id} value={n.id}>{n.label} ({n.type})</option>
                    ))}
                </select>
                <button
                  disabled={!linkSourceId}
                  onClick={() => {
                    if (linkSourceId && onLinkNode) {
                      onLinkNode(linkSourceId, (data as any).id);
                      setLinkSourceId('');
                    }
                  }}
                  className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded border border-indigo-200 hover:bg-indigo-100 disabled:opacity-50"
                >
                  <LinkIcon className="w-3 h-3" />
                </button>
              </div>
            </div>
            
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">Leads To / Discoveries</h3>
              {relatedNodes.outgoing.length > 0 && (
                <div className="space-y-2 mb-3">
                  {relatedNodes.outgoing.map((node: any) => (
                    <button
                      key={node.id}
                      onClick={() => onSelectNode?.(node.id)}
                      className="w-full text-left p-2 bg-white rounded border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all flex items-center gap-2"
                    >
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        node.type === 'material' && "bg-purple-500",
                        node.type === 'phenomenon' && "bg-amber-500",
                        node.type === 'hypothesis' && "bg-sky-500",
                        node.type === 'mechanism' && "bg-indigo-500",
                      )} />
                      <span className="text-sm font-medium text-slate-700 truncate">{node.label}</span>
                    </button>
                  ))}
                </div>
              )}
              
              {/* Link existing node as target */}
              <div className="flex gap-2 mb-3">
                <select
                  value={linkTargetId}
                  onChange={(e) => setLinkTargetId(e.target.value)}
                  className="flex-1 text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Link existing node...</option>
                  {allNodes
                    .filter(n => n.id !== (data as any).id && !relatedNodes.outgoing.some((out: any) => out.id === n.id))
                    .map(n => (
                      <option key={n.id} value={n.id}>{n.label} ({n.type})</option>
                    ))}
                </select>
                <button
                  disabled={!linkTargetId}
                  onClick={() => {
                    if (linkTargetId && onLinkNode) {
                      onLinkNode((data as any).id, linkTargetId);
                      setLinkTargetId('');
                    }
                  }}
                  className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded border border-indigo-200 hover:bg-indigo-100 disabled:opacity-50"
                >
                  <LinkIcon className="w-3 h-3" />
                </button>
              </div>
              
              <div className="flex gap-2 flex-wrap">
                 <button 
                   onClick={() => onAddLinkedNode?.((data as any).id, 'phenomenon')}
                   className="flex-1 py-2 px-3 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all flex items-center justify-center gap-1"
                 >
                   <Plus className="w-3 h-3" /> Phenomenon
                 </button>
                 <button 
                   onClick={() => onAddLinkedNode?.((data as any).id, 'hypothesis')}
                   className="flex-1 py-2 px-3 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all flex items-center justify-center gap-1"
                 >
                   <Plus className="w-3 h-3" /> Hypothesis
                 </button>
                 <button 
                   onClick={() => onAddLinkedNode?.((data as any).id, 'mechanism')}
                   className="flex-1 py-2 px-3 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all flex items-center justify-center gap-1"
                 >
                   <Plus className="w-3 h-3" /> Mechanism
                 </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
