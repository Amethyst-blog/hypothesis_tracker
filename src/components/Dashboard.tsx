import React, { useState } from 'react';
import { Plus, Trash2, Upload, FileJson, ArrowRight, FolderOpen } from 'lucide-react';
import { Project } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';

interface DashboardProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onCreateProject: (name: string, description: string) => void;
  onDeleteProject: (id: string) => void;
  onImportProject: (project: Project) => void;
  onCreateSample: () => void;
}

export function Dashboard({ projects, onSelectProject, onCreateProject, onDeleteProject, onImportProject, onCreateSample }: DashboardProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProjectName.trim()) {
      onCreateProject(newProjectName, newProjectDesc);
      setNewProjectName('');
      setNewProjectDesc('');
      setIsCreating(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        // Basic validation
        if (json.nodes && json.edges) {
          const newProject: Project = {
            id: uuidv4(),
            name: json.name || file.name.replace('.json', ''),
            description: json.description || 'Imported project',
            nodes: json.nodes,
            edges: json.edges,
            todoList: json.todoList || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          onImportProject(newProject);
        } else {
          alert('Invalid project file format');
        }
      } catch (err) {
        console.error('Failed to parse JSON', err);
        alert('Failed to parse JSON file');
      }
      // Clear the input so the same file can be uploaded again if needed
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Hypothesis Projects</h1>
            <p className="text-slate-500 mt-1">Manage your scientific inquiries and hypothesis maps</p>
          </div>
          <div className="flex gap-3">
            <label className="cursor-pointer px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center gap-2 font-medium shadow-sm">
              <Upload className="w-4 h-4" />
              Import JSON
              <input type="file" accept=".json" className="hidden" onChange={handleFileUpload} />
            </label>
            <button 
              onClick={onCreateSample}
              className="px-4 py-2 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg hover:bg-indigo-100 transition-all flex items-center gap-2 font-medium shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Create Sample
            </button>
            <button 
              onClick={() => setIsCreating(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center gap-2 font-medium shadow-sm shadow-indigo-200"
            >
              <Plus className="w-4 h-4" />
              New Project
            </button>
          </div>
        </div>

        {isCreating && (
          <div className="mb-8 bg-white p-6 rounded-xl shadow-sm border border-slate-200 animate-in fade-in slide-in-from-top-4">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Create New Project</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Project Name</label>
                <input
                  autoFocus
                  type="text"
                  value={newProjectName}
                  onChange={e => setNewProjectName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  placeholder="e.g., Quantum Entanglement Study"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
                <input
                  type="text"
                  value={newProjectDesc}
                  onChange={e => setNewProjectDesc(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  placeholder="Brief description of the research goal"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium shadow-sm"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(project => (
            <div 
              key={project.id}
              className="group bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer relative overflow-hidden"
              onClick={() => onSelectProject(project)}
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600 group-hover:bg-indigo-100 transition-colors">
                    <FolderOpen className="w-6 h-6" />
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('Are you sure you want to delete this project?')) {
                        onDeleteProject(project.id);
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                    title="Delete Project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-indigo-700 transition-colors">
                  {project.name}
                </h3>
                <p className="text-slate-500 text-sm mb-6 line-clamp-2 h-10">
                  {project.description || 'No description provided.'}
                </p>
                
                <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <FileJson className="w-3 h-3" />
                      {project.nodes?.length || 0} nodes
                    </span>
                    <span>
                      Updated {format(new Date(project.updatedAt), 'MMM d, yyyy')}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            </div>
          ))}
          
          {projects.length === 0 && !isCreating && (
            <div className="col-span-full py-12 text-center bg-white rounded-xl border border-dashed border-slate-300">
              <div className="mx-auto w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <FolderOpen className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-1">No projects yet</h3>
              <p className="text-slate-500 mb-6">Create your first hypothesis verification project to get started.</p>
              <div className="flex justify-center gap-3">
                <label className="cursor-pointer px-4 py-2 bg-white text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-all inline-flex items-center gap-2 font-medium shadow-sm">
                  <Upload className="w-4 h-4" />
                  Import JSON
                  <input type="file" accept=".json" className="hidden" onChange={handleFileUpload} />
                </label>
                <button 
                  onClick={() => setIsCreating(true)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all inline-flex items-center gap-2 font-medium shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  Create Project
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
