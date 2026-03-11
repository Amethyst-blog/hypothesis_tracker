import React from 'react';
import { NodeData } from '@/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle, AlertCircle, HelpCircle, ArrowLeft } from 'lucide-react';

interface TimelineProps {
  nodes: (NodeData & { id: string })[];
  isOpen: boolean;
  onClose: () => void;
  onSelectNode?: (id: string) => void;
}

export function Timeline({ nodes, isOpen, onClose, onSelectNode }: TimelineProps) {
  // Filter for hypotheses and phenomena, sort by creation time
  const timelineItems = nodes
    .filter(n => n.type === 'hypothesis' || n.type === 'phenomenon')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className={cn(
      "fixed left-0 top-0 h-full w-[320px] bg-white border-r border-slate-200 shadow-xl transform transition-transform duration-300 z-40 flex flex-col",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
        <button 
          onClick={onClose}
          className="p-1 hover:bg-slate-200 rounded text-slate-500"
          title="Back to Board"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="font-bold text-slate-900">Timeline</h2>
          <p className="text-xs text-slate-500">History of observations & verifications</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {timelineItems.map((item, idx) => (
          <div 
            key={idx} 
            className="relative pl-6 border-l-2 border-slate-200 last:border-0 cursor-pointer group"
            onClick={() => {
              if (onSelectNode) {
                onSelectNode(item.id);
                // Optional: Close timeline on select? User said "jump to corresponding node", usually implies focusing it.
                // Keeping timeline open allows browsing.
              }
            }}
          >
            <div className={cn(
              "absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-white shadow-sm group-hover:scale-110 transition-transform",
              item.type === 'hypothesis' ? "bg-sky-500" : "bg-amber-500"
            )} />
            
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs font-mono text-slate-400">
                {format(new Date(item.createdAt), 'MMM d, HH:mm')}
              </span>
              {item.type === 'hypothesis' && (
                <div className="flex items-center">
                  {item.status === 'success' && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                  {item.status === 'failure' && <XCircle className="w-3 h-3 text-red-500" />}
                  {item.status === 'in-progress' && <AlertCircle className="w-3 h-3 text-blue-500" />}
                  {item.status === 'pending' && <HelpCircle className="w-3 h-3 text-slate-400" />}
                </div>
              )}
            </div>
            
            <h3 className="text-sm font-medium text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">{item.label}</h3>
            <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
            
            {item.type === 'hypothesis' && item.conclusion && (
              <div className="mt-2 p-2 bg-slate-50 rounded text-xs text-slate-600 italic border border-slate-100">
                "{item.conclusion}"
              </div>
            )}
          </div>
        ))}

        {timelineItems.length === 0 && (
          <div className="text-center text-slate-400 text-sm py-10">
            No history yet.
          </div>
        )}
      </div>
    </div>
  );
}
