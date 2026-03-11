import React, { useState, useEffect } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { Dashboard } from './components/Dashboard';
import { ProjectBoard } from './components/ProjectBoard';
import { Project } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { getProjects, createProject, updateProject, deleteProject, importProject } from './services/api';

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await getProjects();
      setProjects(data);
      setError(null);
    } catch (err) {
      console.error('Failed to load projects:', err);
      // Fallback to empty list if localStorage fails (e.g. quota exceeded or disabled)
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (name: string, description: string) => {
    try {
      const newProject = await createProject(name, description);
      setProjects(prev => [newProject, ...prev]);
      setCurrentProject(newProject);
    } catch (err) {
      console.error('Failed to create project:', err);
      // You might want to show a toast or alert here
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await deleteProject(id);
      setProjects(prev => prev.filter(p => p.id !== id));
      if (currentProject?.id === id) {
        setCurrentProject(null);
      }
    } catch (err) {
      console.error('Failed to delete project:', err);
    }
  };

  const handleUpdateProject = async (updatedProject: Project, stayOpen: boolean = true) => {
    try {
      const savedProject = await updateProject(updatedProject);
      setProjects(prev => prev.map(p => p.id === savedProject.id ? savedProject : p));
      if (stayOpen) {
        setCurrentProject(savedProject);
      }
    } catch (err) {
      console.error('Failed to update project:', err);
    }
  };

  const handleImportProject = async (project: Project) => {
    try {
      await importProject(project);
      setProjects(prev => {
        // Check if exists to update or prepend
        const exists = prev.some(p => p.id === project.id);
        if (exists) {
          return prev.map(p => p.id === project.id ? project : p);
        }
        return [project, ...prev];
      });
      setCurrentProject(project);
    } catch (err) {
      console.error('Failed to import project:', err);
    }
  };

  const handleCreateSample = async () => {
    try {
      const sampleProject: Project = {
        id: '', // Will be assigned by backend or we use update
        name: 'Debug Sample Project',
        description: 'A sample project with tasks, reason nodes, and timeline data.',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        todoList: [
          { id: 't1', text: 'Buy more Zinc', completed: false },
          { id: 't2', text: 'Calibrate pH meter', completed: true },
        ],
        nodes: [
          {
            id: '1',
            type: 'material',
            position: { x: 250, y: 0 },
            data: { 
              label: 'Copper Sulfate Solution', 
              type: 'material', 
              description: 'Standard 0.5M solution prepared in lab.',
              quantity: '500ml',
              createdAt: new Date(Date.now() - 10000000).toISOString(),
              tasks: [
                { id: 'nt1', text: 'Check expiration date', completed: true, syncedToGlobal: false }
              ]
            },
          },
          {
            id: '2',
            type: 'phenomenon',
            position: { x: 250, y: 200 },
            data: { 
              label: 'Blue Color Fading', 
              type: 'phenomenon', 
              description: 'The solution turned pale after adding Zinc.',
              source: 'Experiment A-1',
              createdAt: new Date(Date.now() - 8000000).toISOString(),
              tasks: [
                { id: 'nt2', text: 'Record exact time of fading', completed: false, syncedToGlobal: true }
              ]
            },
          },
          {
            id: 'r1',
            type: 'reason',
            position: { x: 250, y: 350 },
            data: {
              label: 'Context Switch',
              type: 'reason',
              currentActivity: 'Analyzing fading speed',
              jumpReason: 'Noticed precipitation',
              alert: 'Check temperature first!',
              createdAt: new Date(Date.now() - 7000000).toISOString(),
            }
          },
          {
            id: '3',
            type: 'hypothesis',
            position: { x: 100, y: 500 },
            data: { 
              label: 'Displacement Reaction', 
              type: 'hypothesis', 
              description: 'Zinc is more reactive than Copper.',
              status: 'success',
              target: 'Verify reactivity series',
              result: 'Zinc dissolved, Copper precipitated',
              conclusion: 'Hypothesis confirmed.',
              verificationTime: new Date(Date.now() - 6000000).toISOString(),
              createdAt: new Date(Date.now() - 6000000).toISOString(),
              mechanism: 'Redox',
              rawMaterials: 'Spectroscopy Data Set 4',
              tasks: [
                { id: 'nt3', text: 'Write conclusion report', completed: false, syncedToGlobal: true }
              ]
            },
          },
          {
            id: '4',
            type: 'hypothesis',
            position: { x: 400, y: 500 },
            data: { 
              label: 'Contamination', 
              type: 'hypothesis', 
              description: 'The beaker was dirty.',
              status: 'failure',
              target: 'Check for impurities',
              result: 'Beaker was clean',
              conclusion: 'Not the cause.',
              verificationTime: new Date(Date.now() - 5000000).toISOString(),
              createdAt: new Date(Date.now() - 5000000).toISOString(),
              mechanism: 'External Factor'
            },
          },
        ],
        edges: [
          { id: 'e1-2', source: '1', target: '2', animated: true, reconnectable: true },
          { id: 'e2-r1', source: '2', target: 'r1', animated: true, reconnectable: true },
          { id: 'er1-3', source: 'r1', target: '3', animated: true, reconnectable: true },
          { id: 'e2-4', source: '2', target: '4', reconnectable: true },
        ]
      };

      // First create the project to get an ID
      const newProject = await createProject(sampleProject.name, sampleProject.description || '');
      
      // Then update it with the full data
      const fullProject = { ...sampleProject, id: newProject.id };
      await updateProject(fullProject);
      
      setProjects(prev => [fullProject, ...prev]);
      setCurrentProject(fullProject);
    } catch (err) {
      console.error('Failed to create sample project:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="text-slate-500">Loading projects...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <ReactFlowProvider>
        {currentProject ? (
          <ProjectBoard 
            key={currentProject.id}
            project={currentProject} 
            onBack={() => setCurrentProject(null)}
            onSave={handleUpdateProject}
          />
        ) : (
          <Dashboard 
            projects={projects}
            onSelectProject={setCurrentProject}
            onCreateProject={handleCreateProject}
            onDeleteProject={handleDeleteProject}
            onImportProject={handleImportProject}
            onCreateSample={handleCreateSample}
          />
        )}
      </ReactFlowProvider>
    </ErrorBoundary>
  );
}
