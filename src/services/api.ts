import { Project } from '../types';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'hypothesis_tracker_projects';

// Helper to simulate network delay for realism (optional)
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const getStoredProjects = (): Project[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
};

const saveProjects = (projects: Project[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
};

export const getProjects = async (): Promise<Project[]> => {
  await delay(300); // Simulate network
  return getStoredProjects();
};

export const createProject = async (name: string, description: string): Promise<Project> => {
  await delay(300);
  const projects = getStoredProjects();
  const newProject: Project = {
    id: uuidv4(),
    name,
    description,
    nodes: [],
    edges: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    todoList: []
  };
  
  projects.unshift(newProject);
  saveProjects(projects);
  return newProject;
};

export const updateProject = async (project: Project): Promise<Project> => {
  await delay(300);
  const projects = getStoredProjects();
  const index = projects.findIndex(p => p.id === project.id);
  
  if (index === -1) {
    // If project doesn't exist (e.g. new sample), add it
    // This handles the case where we create a sample project with ID '' then update it
    if (project.id === '') {
        project.id = uuidv4();
        projects.unshift(project);
    } else {
        throw new Error('Project not found');
    }
  } else {
    projects[index] = { ...project, updatedAt: new Date().toISOString() };
  }
  
  saveProjects(projects);
  return project;
};

export const deleteProject = async (id: string): Promise<void> => {
  await delay(300);
  const projects = getStoredProjects();
  const filtered = projects.filter(p => p.id !== id);
  saveProjects(filtered);
};

export const importProject = async (project: Project): Promise<Project> => {
  await delay(300);
  const projects = getStoredProjects();
  
  // Check if project with same ID exists
  const index = projects.findIndex(p => p.id === project.id);
  
  if (index !== -1) {
    // Overwrite existing
    projects[index] = project;
  } else {
    // Add new
    projects.unshift(project);
  }
  
  saveProjects(projects);
  return project;
};
