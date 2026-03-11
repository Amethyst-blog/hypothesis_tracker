import React, { memo, useState, useCallback } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Beaker, Eye, Lightbulb, Clock, CheckCircle2, XCircle, AlertCircle, HelpCircle, Split, Variable, Cog, ChevronDown, ChevronUp, Plus, ListTodo, ArrowUpFromLine, ArrowDownFromLine, AlertTriangle, Activity, ArrowRight, BookOpen, Flag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NodeData, VerificationStatus, Task } from '@/types';

const StatusIcon = ({ status }: { status?: VerificationStatus }) => {
  switch (status) {
    case 'success': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
    case 'failure': return <XCircle className="w-4 h-4 text-red-500" />;
    case 'in-progress': return <AlertCircle className="w-4 h-4 text-blue-500" />;
    case 'decomposed': return <Split className="w-4 h-4 text-slate-500" />;
    default: return <HelpCircle className="w-4 h-4 text-slate-400" />;
  }
};

const NodeIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'material': return <Beaker className="w-5 h-5 text-purple-500" />;
    case 'phenomenon': return <Eye className="w-5 h-5 text-amber-500" />;
    case 'hypothesis': return <Lightbulb className="w-5 h-5 text-sky-500" />;
    case 'variable': return <Variable className="w-5 h-5 text-pink-500" />;
    case 'mechanism': return <Cog className="w-5 h-5 text-indigo-500" />;
    case 'reason': return <ArrowRight className="w-5 h-5 text-orange-500" />;
    case 'literature': return <BookOpen className="w-5 h-5 text-teal-500" />;
    default: return null;
  }
};

const TaskList = ({ tasks, onAddTask, onToggleTask, onSyncTask }: { 
  tasks?: Task[], 
  onAddTask: (text: string) => void, 
  onToggleTask: (id: string) => void,
  onSyncTask: (id: string) => void
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [newTask, setNewTask] = useState('');

  const sortedTasks = [...(tasks || [])].sort((a, b) => {
    if (a.completed === b.completed) return 0;
    return a.completed ? 1 : -1;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (newTask.trim()) {
      onAddTask(newTask.trim());
      setNewTask('');
    }
  };

  if (!tasks || (tasks.length === 0 && !isOpen)) {
    return (
      <button 
        onClick={(e) => { e.stopPropagation(); setIsOpen(true); }}
        onMouseDown={(e) => e.stopPropagation()}
        className="mt-2 flex items-center gap-1 text-xs text-slate-400 hover:text-indigo-500 transition-colors w-full justify-center py-1 border-t border-slate-100 nodrag relative z-10"
      >
        <ListTodo className="w-3 h-3" />
        <span>Add Tasks</span>
      </button>
    );
  }

  return (
    <div className="mt-3 border-t border-slate-100 pt-2 relative z-10">
      <div 
        className="flex items-center justify-between cursor-pointer text-xs font-medium text-slate-500 mb-2 nodrag"
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1">
          <ListTodo className="w-3 h-3" />
          <span>Tasks ({tasks.filter(t => !t.completed).length})</span>
        </div>
        {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </div>

      {isOpen && (
        <div className="space-y-2">
          <div className="max-h-[120px] overflow-y-auto space-y-1 pr-1 nodrag" onMouseDown={(e) => e.stopPropagation()}>
            {sortedTasks.map(task => (
              <div key={task.id} className={cn("flex items-start gap-2 text-xs group", task.completed && "opacity-50")}>
                <input 
                  type="checkbox" 
                  checked={task.completed} 
                  onChange={(e) => { e.stopPropagation(); onToggleTask(task.id); }}
                  onMouseDown={(e) => e.stopPropagation()}
                  className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span className={cn("flex-1 break-words", task.completed && "line-through")}>{task.text}</span>
                <button 
                  onClick={(e) => { e.stopPropagation(); onSyncTask(task.id); }}
                  onMouseDown={(e) => e.stopPropagation()}
                  className={cn(
                    "opacity-0 group-hover:opacity-100 transition-opacity",
                    task.syncedToGlobal ? "text-indigo-500 opacity-100" : "text-slate-300 hover:text-indigo-500"
                  )}
                  title="Sync to Global To-Do"
                >
                  <ArrowUpFromLine className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={handleAdd} className="flex gap-1 nodrag" onMouseDown={(e) => e.stopPropagation()}>
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              placeholder="New task..."
              className="flex-1 text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
            />
            <button 
              type="submit" 
              className="p-1 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100" 
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <Plus className="w-3 h-3" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

const BaseNode = ({ id, data, selected }: NodeProps<any>) => {
  const { 
    label, 
    type, 
    status, 
    description, 
    dimmed, 
    collapsed, 
    tasks, 
    rawMaterials, 
    currentActivity, 
    jumpReason, 
    alert,
    source,
    target,
    quantity,
    conclusion,
    displaySettings = {} 
  } = data as NodeData & { displaySettings?: Record<string, boolean> };
  
  // Handlers passed via data
  const onCollapseIncoming = (data as any).onCollapseIncoming;
  const onCollapseOutgoing = (data as any).onCollapseOutgoing;
  const onUpdateNode = (data as any).onUpdateNode;

  const isVisible = (field: string) => displaySettings[field] !== false;

  const handleAddTask = (text: string) => {
    if (onUpdateNode) {
      const newTasks = [...(tasks || []), { id: crypto.randomUUID(), text, completed: false }];
      onUpdateNode(id, { tasks: newTasks });
    }
  };

  const handleToggleTask = (taskId: string) => {
    if (onUpdateNode && tasks) {
      const newTasks = tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
      onUpdateNode(id, { tasks: newTasks });
    }
  };

  const handleSyncTask = (taskId: string) => {
    if (onUpdateNode && tasks) {
      const newTasks = tasks.map(t => t.id === taskId ? { ...t, syncedToGlobal: !t.syncedToGlobal } : t);
      onUpdateNode(id, { tasks: newTasks });
    }
  };

  const handleRawMaterialsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onUpdateNode) {
      onUpdateNode(id, { rawMaterials: e.target.value });
    }
  };

  let statusColor = "border-slate-200";
  if (type === 'hypothesis' && status) {
    switch (status) {
      case 'success': statusColor = "border-emerald-400 bg-emerald-50/30"; break;
      case 'failure': statusColor = "border-red-400 bg-red-50/30"; break;
      case 'in-progress': statusColor = "border-blue-400 bg-blue-50/30"; break;
      default: statusColor = "border-slate-200";
    }
  } else if (type === 'variable') {
    if (status === 'decomposed') {
      statusColor = "border-slate-300 bg-slate-100 border-dashed";
    } else {
      statusColor = "border-pink-200 bg-pink-50/30";
    }
  } else if (type === 'material') {
    statusColor = "border-purple-200 bg-purple-50/30";
  } else if (type === 'phenomenon') {
    statusColor = "border-amber-200 bg-amber-50/30";
  } else if (type === 'mechanism') {
    statusColor = "border-indigo-200 bg-indigo-50/30";
  } else if (type === 'reason') {
    statusColor = "border-orange-200 bg-orange-50/30";
  } else if (type === 'literature') {
    statusColor = "border-teal-200 bg-teal-50/30";
  }

  const borderColor = selected 
    ? "border-indigo-500 ring-2 ring-indigo-500/20" 
    : statusColor;
    
  const baseOpacity = data.opacity !== undefined ? data.opacity / 100 : 1;
  const nodeOpacity = dimmed ? baseOpacity * 0.3 : baseOpacity;
  const filterStyle = dimmed ? "grayscale(100%)" : "none";

  if (type === 'reason') {
    return (
      <div 
        className={cn(
          "rounded-lg border shadow-sm w-[240px] transition-all duration-200 bg-white p-3 group/node",
          borderColor
        )}
        style={{ opacity: nodeOpacity, filter: filterStyle }}
      >
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 opacity-0 group-hover/node:opacity-100 transition-opacity z-20">
          <button 
            onClick={(e) => { e.stopPropagation(); onCollapseIncoming && onCollapseIncoming(id); }}
            className="bg-white border border-slate-200 rounded-full p-1 shadow-sm hover:bg-slate-50 text-slate-500"
            title="Collapse Incoming"
          >
            <ArrowUpFromLine className="w-3 h-3" />
          </button>
        </div>

        <Handle type="target" position={Position.Top} className="!bg-slate-300 !w-3 !h-3 !z-50" />
        
        <div className="flex items-center gap-2 mb-2 border-b border-orange-100 pb-2">
          <Activity className="w-4 h-4 text-orange-500" />
          <span className="text-xs font-bold text-orange-700 uppercase">Jump Reason</span>
        </div>

        <div className="space-y-2 text-xs">
          {currentActivity && isVisible('currentActivity') && (
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Doing</span>
              <div className="font-medium text-slate-700">{currentActivity}</div>
            </div>
          )}
          {jumpReason && isVisible('jumpReason') && (
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Why Jump</span>
              <div className="font-medium text-slate-700">{jumpReason}</div>
            </div>
          )}
          {alert && isVisible('alert') && (
            <div className="flex items-start gap-1 bg-red-50 p-1.5 rounded text-red-700 border border-red-100">
              <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
              <span>{alert}</span>
            </div>
          )}
        </div>

        <Handle type="source" position={Position.Bottom} className="!bg-slate-300 !w-3 !h-3 !z-50" />

        <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 opacity-0 group-hover/node:opacity-100 transition-opacity z-20">
          <button 
            onClick={(e) => { e.stopPropagation(); onCollapseOutgoing && onCollapseOutgoing(id); }}
            className="bg-white border border-slate-200 rounded-full p-1 shadow-sm hover:bg-slate-50 text-slate-500"
            title="Collapse Outgoing"
          >
            <ArrowDownFromLine className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "rounded-xl border shadow-sm w-[280px] transition-all duration-200 bg-white group/node",
        borderColor
      )}
      style={{ opacity: nodeOpacity, filter: filterStyle }}
    >
      <div className="absolute -top-5 left-1/2 -translate-x-1/2 opacity-0 group-hover/node:opacity-100 transition-opacity z-20">
        <button 
          onClick={(e) => { e.stopPropagation(); onCollapseIncoming && onCollapseIncoming(id); }}
          className="bg-white border border-slate-200 rounded-full p-1 shadow-sm hover:bg-slate-50 text-slate-500"
          title="Collapse Incoming"
        >
          <ArrowUpFromLine className="w-3 h-3" />
        </button>
      </div>

      <Handle type="target" position={Position.Top} className="!bg-slate-300 !w-3 !h-3 !z-50" />
      
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-slate-50 rounded-lg border border-slate-100">
              <NodeIcon type={type} />
            </div>
            <div>
              <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">{type}</div>
              <div className="font-semibold text-slate-900 leading-tight">{label}</div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {data.isFlagged && <Flag className="w-4 h-4 text-amber-500 fill-amber-500" />}
            {type === 'hypothesis' && isVisible('status') && <StatusIcon status={status} />}
            {type === 'variable' && isVisible('status') && <StatusIcon status={status} />}
          </div>
        </div>
        
        {type === 'hypothesis' && (data as NodeData).mechanism && (
          <div className="mt-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
              <Cog className="w-3 h-3 mr-1" />
              {(data as NodeData).mechanism}
            </span>
          </div>
        )}
        
        {description && isVisible('description') && (
          <div className="text-sm text-slate-500 mt-2 whitespace-pre-wrap">
            {description}
          </div>
        )}

        {/* Type Specific Fields */}
        <div className="space-y-2 mt-2">
          {type === 'material' && quantity && isVisible('quantity') && (
            <div className="flex items-center gap-2 text-xs bg-purple-50 p-2 rounded-lg text-purple-700">
              <Beaker className="w-3 h-3" />
              <span className="font-mono">{quantity}</span>
            </div>
          )}

          {type === 'phenomenon' && source && isVisible('source') && (
            <div className="flex items-center gap-2 text-xs bg-amber-50 p-2 rounded-lg text-amber-700">
              <Eye className="w-3 h-3" />
              <span>Source: {source}</span>
            </div>
          )}

          {type === 'hypothesis' && (
            <>
              {target && isVisible('target') && (
                <div className="flex items-center gap-2 text-xs bg-sky-50 p-2 rounded-lg text-sky-700">
                  <Lightbulb className="w-3 h-3" />
                  <span>Goal: {target}</span>
                </div>
              )}
              {conclusion && isVisible('conclusion') && (
                <div className={cn(
                  "text-xs p-2 rounded-lg border",
                  status === 'success' ? "bg-emerald-100/50 border-emerald-200 text-emerald-900" :
                  status === 'failure' ? "bg-red-100/50 border-red-200 text-red-900" :
                  "bg-slate-100/50 border-slate-200 text-slate-700"
                )}>
                  <span className="font-semibold block mb-1">Conclusion:</span>
                  <div className="whitespace-pre-wrap">{conclusion}</div>
                </div>
              )}
              {rawMaterials && isVisible('rawMaterials') && (
                <div className="text-xs p-2 rounded-lg border bg-slate-100/50 border-slate-200 text-slate-700">
                  <span className="font-semibold block mb-1">Raw Data:</span>
                  <div className="font-mono text-[10px] break-words whitespace-pre-wrap">{rawMaterials}</div>
                </div>
              )}
            </>
          )}

          {type === 'literature' && (
            <>
              {((data as NodeData).author || (data as NodeData).year) && (
                <div className="text-xs text-slate-600 font-medium flex gap-2">
                  {(data as NodeData).author && <span>{(data as NodeData).author}</span>}
                  {(data as NodeData).year && <span className="text-slate-400">({(data as NodeData).year})</span>}
                </div>
              )}
              {(data as NodeData).citation && (
                <div className="text-[10px] text-slate-400 italic whitespace-pre-wrap">
                  {(data as NodeData).citation}
                </div>
              )}
              {(data as NodeData).keyInsights && (
                <div className="text-xs bg-teal-50 p-2 rounded border border-teal-100 text-teal-800 mt-1">
                  <div className="font-semibold mb-1 flex items-center gap-1 text-[10px] uppercase tracking-wide">
                    <Lightbulb className="w-3 h-3" /> Key Insights
                  </div>
                  <div className="whitespace-pre-wrap">{(data as NodeData).keyInsights}</div>
                </div>
              )}
            </>
          )}
        </div>

        {type === 'hypothesis' && !rawMaterials && isVisible('rawMaterials') && (
          <div className="mt-3 pt-2 border-t border-slate-100">
             <label className="text-[10px] uppercase text-slate-400 font-semibold block mb-1">Raw Materials / Data</label>
             <input 
               type="text" 
               value={rawMaterials || ''} 
               onChange={handleRawMaterialsChange}
               placeholder="e.g. Dataset A..."
               className="w-full text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-500 bg-slate-50"
             />
          </div>
        )}

        {isVisible('tasks') && (
          <TaskList 
            tasks={tasks} 
            onAddTask={handleAddTask} 
            onToggleTask={handleToggleTask} 
            onSyncTask={handleSyncTask}
          />
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-slate-300 !w-3 !h-3 !z-50" />

      <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 opacity-0 group-hover/node:opacity-100 transition-opacity z-20">
        <button 
          onClick={(e) => { e.stopPropagation(); onCollapseOutgoing && onCollapseOutgoing(id); }}
          className="bg-white border border-slate-200 rounded-full p-1 shadow-sm hover:bg-slate-50 text-slate-500"
          title="Collapse Outgoing"
        >
          <ArrowDownFromLine className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

export default memo(BaseNode);
