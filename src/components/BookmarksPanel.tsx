import React, { useState } from 'react';
import { Bookmark, NodeData } from '@/types';
import { MapPin, Plus, Trash2, X, Flag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useReactFlow, Node } from '@xyflow/react';
import { v4 as uuidv4 } from 'uuid';

interface BookmarksPanelProps {
  bookmarks: Bookmark[];
  onUpdateBookmarks: (bookmarks: Bookmark[]) => void;
  nodes: Node[];
  isOpen: boolean;
  onClose: () => void;
}

export function BookmarksPanel({ bookmarks, onUpdateBookmarks, nodes, isOpen, onClose }: BookmarksPanelProps) {
  const { getViewport, setViewport, setCenter } = useReactFlow();
  const [newName, setNewName] = useState('');

  if (!isOpen) return null;

  const flaggedNodes = nodes.filter(n => (n.data as unknown as NodeData).isFlagged);

  const handleAddBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const { x, y, zoom } = getViewport();
    const newBookmark: Bookmark = {
      id: uuidv4(),
      name: newName.trim(),
      x,
      y,
      zoom,
      createdAt: new Date().toISOString(),
    };

    onUpdateBookmarks([...bookmarks, newBookmark]);
    setNewName('');
  };

  const handleGoToBookmark = (bookmark: Bookmark) => {
    setViewport({ x: bookmark.x, y: bookmark.y, zoom: bookmark.zoom }, { duration: 800 });
  };

  const handleGoToNode = (node: Node) => {
    setCenter(node.position.x + (node.measured?.width || 280) / 2, node.position.y + (node.measured?.height || 150) / 2, { duration: 800, zoom: 1.5 });
  };

  const handleDeleteBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateBookmarks(bookmarks.filter(b => b.id !== id));
  };

  return (
    <div className="absolute top-4 left-16 z-50 w-64 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh]">
      <div className="flex items-center justify-between p-3 border-b border-slate-100 bg-slate-50">
        <div className="flex items-center gap-2 text-slate-700 font-medium">
          <MapPin className="w-4 h-4 text-indigo-500" />
          <span>Map Bookmarks</span>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded text-slate-500 transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 border-b border-slate-100">
        <form onSubmit={handleAddBookmark} className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Name current view..."
            className="flex-1 text-sm border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={!newName.trim()}
            className="p-1.5 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Save current view"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-4">
        {bookmarks.length > 0 && (
          <div className="space-y-1">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2 pb-1">Saved Views</div>
            {bookmarks.map(bookmark => (
              <div
                key={bookmark.id}
                onClick={() => handleGoToBookmark(bookmark)}
                className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-md cursor-pointer group transition-colors border border-transparent hover:border-slate-100"
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-sm text-slate-700 truncate">{bookmark.name}</span>
                </div>
                <button
                  onClick={(e) => handleDeleteBookmark(bookmark.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-all shrink-0"
                  title="Delete bookmark"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {flaggedNodes.length > 0 && (
          <div className="space-y-1">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2 pb-1">Flagged Cards</div>
            {flaggedNodes.map(node => {
              const data = node.data as unknown as NodeData;
              return (
                <div
                  key={node.id}
                  onClick={() => handleGoToNode(node)}
                  className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-md cursor-pointer group transition-colors border border-transparent hover:border-slate-100"
                >
                  <Flag className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
                  <span className="text-sm text-slate-700 truncate">{data.label}</span>
                </div>
              );
            })}
          </div>
        )}

        {bookmarks.length === 0 && flaggedNodes.length === 0 && (
          <div className="text-center p-4 text-sm text-slate-400 italic">
            No bookmarks or flagged cards yet.
          </div>
        )}
      </div>
    </div>
  );
}
