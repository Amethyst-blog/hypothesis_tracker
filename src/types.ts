export type NodeType = 'material' | 'phenomenon' | 'hypothesis' | 'variable' | 'mechanism' | 'reason' | 'literature';

export type VerificationStatus = 'pending' | 'in-progress' | 'success' | 'failure' | 'decomposed';

export type Priority = 'critical' | 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  syncedToGlobal?: boolean;
}

export interface NodeData {
  label: string;
  description?: string;
  type: NodeType;
  createdAt: string; // ISO string
  isFlagged?: boolean;
  
  // Material specific
  quantity?: string;

  // Phenomenon specific
  source?: string;
  observedAt?: string;

  // Hypothesis specific
  target?: string;
  result?: string;
  conclusion?: string;
  verificationTime?: string;
  status?: VerificationStatus;
  priority?: Priority;
  markdownContent?: string;
  mechanismId?: string; // ID of the linked mechanism node
  mechanism?: string; // Legacy text field, or display label for the linked mechanism
  rawMaterials?: string; // User input for data used in analysis

  // Reason Node specific
  currentActivity?: string;
  jumpReason?: string;
  alert?: string;

  // Literature specific
  author?: string;
  year?: string;
  citation?: string;
  doi?: string;
  keyInsights?: string;

  // Visual state
  dimmed?: boolean;
  collapsed?: boolean; // If true, outgoing nodes are hidden (or incoming? usually outgoing in a tree, but graph is complex)
  opacity?: number; // Custom opacity for the node (0 to 100)
  
  // Task List
  tasks?: Task[];
}

export interface Bookmark {
  id: string;
  name: string;
  x: number;
  y: number;
  zoom: number;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  nodes: any[]; // Using any[] to avoid circular dependency issues with Node from xyflow, but ideally Node[]
  edges: any[]; // Using any[] for Edge[]
  createdAt: string;
  updatedAt: string;
  todoList?: Task[]; // Global To-Do List
  bookmarks?: Bookmark[]; // Map bookmarks
}
