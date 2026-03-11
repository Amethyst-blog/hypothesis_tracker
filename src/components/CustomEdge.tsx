import React, { useState, useCallback } from 'react';
import { BaseEdge, EdgeLabelRenderer, EdgeProps, getBezierPath, useReactFlow } from '@xyflow/react';
import { Activity, Target, AlertTriangle, X, Edit2, Check, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data,
  selected,
}: EdgeProps) {
  const { setEdges } = useReactFlow();
  const [isEditing, setIsEditing] = useState(false);
  
  // Edge data fields
  const currentActivity = (data?.currentActivity as string) || '';
  const jumpReason = (data?.jumpReason as string) || '';
  const alert = (data?.alert as string) || '';

  const [localActivity, setLocalActivity] = useState(currentActivity);
  const [localReason, setLocalReason] = useState(jumpReason);
  const [localAlert, setLocalAlert] = useState(alert);

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const handleSave = useCallback(() => {
    setEdges((edges) =>
      edges.map((edge) => {
        if (edge.id === id) {
          return {
            ...edge,
            data: {
              ...edge.data,
              currentActivity: localActivity,
              jumpReason: localReason,
              alert: localAlert,
            },
          };
        }
        return edge;
      })
    );
    setIsEditing(false);
  }, [id, localActivity, localReason, localAlert, setEdges]);

  const handleCancel = useCallback(() => {
    setLocalActivity(currentActivity);
    setLocalReason(jumpReason);
    setLocalAlert(alert);
    setIsEditing(false);
  }, [currentActivity, jumpReason, alert]);

  const handleDelete = useCallback(() => {
    setEdges((edges) => edges.filter((edge) => edge.id !== id));
  }, [id, setEdges]);

  const hasContent = currentActivity || jumpReason || alert;

  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
            zIndex: isEditing ? 9999 : 1,
            opacity: style?.opacity !== undefined ? style.opacity : 1,
          }}
          className="nodrag nopan"
        >
          {isEditing ? (
            <div className="bg-white rounded-lg shadow-xl border border-indigo-200 p-3 w-64 flex flex-col gap-2">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-1">
                <span className="text-xs font-bold text-slate-500 uppercase">Edge Properties</span>
                <div className="flex gap-1">
                  <button onClick={handleDelete} className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded" title="Delete Link">
                    <Trash2 className="w-3 h-3" />
                  </button>
                  <button onClick={handleSave} className="p-1 hover:bg-emerald-50 text-emerald-600 rounded" title="Save">
                    <Check className="w-3 h-3" />
                  </button>
                  <button onClick={handleCancel} className="p-1 hover:bg-slate-100 text-slate-400 rounded" title="Cancel">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-2">
                <div>
                  <label className="text-[10px] uppercase text-slate-400 font-semibold flex items-center gap-1 mb-1">
                    <Activity className="w-3 h-3" /> Doing
                  </label>
                  <input
                    type="text"
                    value={localActivity}
                    onChange={(e) => setLocalActivity(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
                    placeholder="Current activity..."
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase text-slate-400 font-semibold flex items-center gap-1 mb-1">
                    <Target className="w-3 h-3" /> Why Jump
                  </label>
                  <input
                    type="text"
                    value={localReason}
                    onChange={(e) => setLocalReason(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
                    placeholder="Reason for jump..."
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase text-red-400 font-semibold flex items-center gap-1 mb-1">
                    <AlertTriangle className="w-3 h-3" /> Alert
                  </label>
                  <input
                    type="text"
                    value={localAlert}
                    onChange={(e) => setLocalAlert(e.target.value)}
                    className="w-full text-xs border border-red-200 rounded px-2 py-1 focus:outline-none focus:border-red-500 text-red-700 placeholder-red-300 bg-red-50/30"
                    placeholder="Warning..."
                  />
                </div>
              </div>
            </div>
          ) : (
            <div 
              className={cn(
                "group relative bg-white rounded-md shadow-sm border transition-all duration-200 cursor-pointer hover:shadow-md hover:border-indigo-300",
                selected ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-slate-200",
                hasContent ? "p-2 min-w-[120px] max-w-[200px]" : "px-2 py-1.5 flex items-center justify-center rounded-full bg-white shadow-sm border border-slate-200"
              )}
              onClick={() => setIsEditing(true)}
            >
              {!hasContent ? (
                <div className="flex items-center gap-1">
                  <Edit2 className="w-3 h-3 text-slate-400 group-hover:text-indigo-500" />
                  <span className="text-[10px] text-slate-400 group-hover:text-indigo-500 font-medium whitespace-nowrap">Edit Link</span>
                </div>
              ) : (
                <div className="space-y-1">
                  {currentActivity && (
                    <div className="flex items-start gap-1.5">
                      <Activity className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                      <span className="text-[10px] font-medium text-slate-600 whitespace-pre-wrap break-words">{currentActivity}</span>
                    </div>
                  )}
                  {jumpReason && (
                    <div className="flex items-start gap-1.5">
                      <Target className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                      <span className="text-[10px] font-medium text-slate-600 whitespace-pre-wrap break-words">{jumpReason}</span>
                    </div>
                  )}
                  {alert && (
                    <div className="flex items-start gap-1.5 text-red-600">
                      <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                      <span className="text-[10px] font-medium whitespace-pre-wrap break-words">{alert}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
