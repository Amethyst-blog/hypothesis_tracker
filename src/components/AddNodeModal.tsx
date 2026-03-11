import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { NodeType, VerificationStatus, Priority } from '@/types';
import { cn } from '@/lib/utils';

interface AddNodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: any) => void;
  initialType?: NodeType;
}

export function AddNodeModal({ isOpen, onClose, onAdd, initialType }: AddNodeModalProps) {
  const [type, setType] = useState<NodeType>(initialType || 'phenomenon');

  React.useEffect(() => {
    if (initialType) {
      setType(initialType);
    }
  }, [initialType, isOpen]);

  const [formData, setFormData] = useState({
    label: '',
    description: '',
    // Material
    quantity: '',
    // Phenomenon
    source: '',
    // Hypothesis
    target: '',
    mechanism: '',
    status: 'pending' as VerificationStatus,
    priority: 'medium' as Priority,
    markdownContent: '',
    // Reason
    currentActivity: '',
    jumpReason: '',
    alert: '',
    // Literature
    author: '',
    year: '',
    citation: '',
    doi: '',
    keyInsights: ''
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      type,
      ...formData,
      createdAt: new Date().toISOString(),
    });
    onClose();
    setFormData({
      label: '',
      description: '',
      quantity: '',
      source: '',
      target: '',
      mechanism: '',
      status: 'pending',
      priority: 'medium',
      markdownContent: '',
      currentActivity: '',
      jumpReason: '',
      alert: '',
      author: '',
      year: '',
      citation: '',
      doi: '',
      keyInsights: ''
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-[600px] max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-slate-900">Add New Node</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-7 gap-2">
            {(['material', 'phenomenon', 'hypothesis', 'variable', 'mechanism', 'reason', 'literature'] as NodeType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={cn(
                  "py-3 px-1 rounded-xl border text-[10px] font-medium capitalize transition-all text-center truncate",
                  type === t 
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600" 
                    : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                )}
                title={t}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
              <input
                required
                type="text"
                value={formData.label}
                onChange={e => setFormData({...formData, label: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                placeholder="e.g., Unexpected Temperature Rise"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 h-24 resize-none"
                placeholder="Brief description..."
              />
            </div>

            {type === 'reason' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Current Activity</label>
                  <input
                    type="text"
                    value={formData.currentActivity}
                    onChange={e => setFormData({...formData, currentActivity: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="What are you working on?"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Jump Reason</label>
                  <input
                    type="text"
                    value={formData.jumpReason}
                    onChange={e => setFormData({...formData, jumpReason: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="Why are you switching context?"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Alert / Warning</label>
                  <input
                    type="text"
                    value={formData.alert}
                    onChange={e => setFormData({...formData, alert: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="Any warnings for this jump?"
                  />
                </div>
              </>
            )}

            {type === 'material' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Quantity / Specs</label>
                <input
                  type="text"
                  value={formData.quantity}
                  onChange={e => setFormData({...formData, quantity: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  placeholder="e.g., 500g of Copper Sulfate"
                />
              </div>
            )}

            {type === 'phenomenon' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Source / Origin</label>
                <input
                  type="text"
                  value={formData.source}
                  onChange={e => setFormData({...formData, source: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  placeholder="e.g., Lab Experiment #42"
                />
              </div>
            )}

            {type === 'hypothesis' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Target / Goal</label>
                  <input
                    type="text"
                    value={formData.target}
                    onChange={e => setFormData({...formData, target: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="What are we trying to prove?"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Mechanism (Legacy Text)</label>
                  <input
                    type="text"
                    value={formData.mechanism}
                    onChange={e => setFormData({...formData, mechanism: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="e.g., Oxidation (Optional, prefer linking)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Initial Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value as VerificationStatus})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="success">Success (Verified)</option>
                    <option value="failure">Failure (Verified)</option>
                  </select>
                </div>
              </>
            )}

            {type === 'variable' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Variable Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value as VerificationStatus})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="pending">Active (Pending)</option>
                    <option value="decomposed">Decomposed (Split)</option>
                  </select>
                </div>
              </>
            )}

            {type === 'literature' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Author</label>
                    <input
                      type="text"
                      value={formData.author}
                      onChange={e => setFormData({...formData, author: e.target.value})}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      placeholder="e.g., Smith et al."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Year</label>
                    <input
                      type="text"
                      value={formData.year}
                      onChange={e => setFormData({...formData, year: e.target.value})}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      placeholder="e.g., 2023"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Citation / Journal</label>
                  <input
                    type="text"
                    value={formData.citation}
                    onChange={e => setFormData({...formData, citation: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="e.g., Nature 590, 123-126"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Key Insights</label>
                  <textarea
                    value={formData.keyInsights}
                    onChange={e => setFormData({...formData, keyInsights: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 h-20 resize-none"
                    placeholder="What did you learn from this?"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Markdown Notes</label>
              <textarea
                value={formData.markdownContent}
                onChange={e => setFormData({...formData, markdownContent: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 h-32 font-mono text-sm"
                placeholder="# Additional Notes\n\n- Observation 1\n- Observation 2"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-50 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 font-medium shadow-sm shadow-indigo-200"
            >
              Create Node
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
