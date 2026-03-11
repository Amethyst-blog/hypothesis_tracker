import React, { useCallback, useState, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  Panel,
  useReactFlow,
  ReactFlowProvider,
  getIncomers,
  getOutgoers,
  getConnectedEdges,
  Position,
  SelectionMode,
  reconnectEdge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Layout, History, FileJson, FileText, Group, ArrowLeft, Save, ListTodo, Filter, Eye, EyeOff, ChevronRight, ChevronDown, CheckSquare, Square, Settings, Hand, MousePointer2, MapPin } from 'lucide-react';

import CustomNode from './CustomNode';
import CustomEdge from './CustomEdge';
import { NodeDetailsPanel } from './NodeDetailsPanel';
import { AddNodeModal } from './AddNodeModal';
import { Timeline } from './Timeline';
import { BookmarksPanel } from './BookmarksPanel';
import { NodeData, NodeType, Project, Task, Bookmark } from '@/types';
import { cn } from '@/lib/utils';

const nodeTypes = {
  material: CustomNode,
  phenomenon: CustomNode,
  hypothesis: CustomNode,
  variable: CustomNode,
  mechanism: CustomNode,
  reason: CustomNode,
  literature: CustomNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

const getLayoutedElements = (nodes: Node[], edges: Edge[], direction = 'TB') => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  const nodeWidth = 280;
  const nodeHeight = 150;

  dagreGraph.setGraph({ rankdir: direction });

  nodes.forEach((node) => {
    if (!node.hidden) {
      dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
    }
  });

  edges.forEach((edge) => {
    if (!edge.hidden) {
      dagreGraph.setEdge(edge.source, edge.target);
    }
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    if (node.hidden) return node;
    const nodeWithPosition = dagreGraph.node(node.id);
    // Safety check if dagre didn't layout this node (e.g. isolated hidden node)
    if (!nodeWithPosition) return node;
    
    return {
      ...node,
      targetPosition: Position.Top,
      sourcePosition: Position.Bottom,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
};

interface ProjectBoardProps {
  project: Project;
  onBack: () => void;
  onSave: (project: Project, stayOpen?: boolean) => void;
}

export function ProjectBoard({ project, onBack, onSave }: ProjectBoardProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(project.nodes || []);
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    (project.edges || []).map(edge => ({
      ...edge,
      type: 'custom',
      reconnectable: true,
      data: {
        currentActivity: '',
        jumpReason: '',
        alert: '',
        ...edge.data
      }
    }))
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTimelineOpen, setIsTimelineOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isTodoListOpen, setIsTodoListOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [sourceNodeId, setSourceNodeId] = useState<string | null>(null);
  const [initialNodeType, setInitialNodeType] = useState<NodeType | undefined>(undefined);
  
  // Filter state
  const [visibleTypes, setVisibleTypes] = useState<Record<string, boolean>>({
    material: true,
    phenomenon: true,
    hypothesis: true,
    variable: true,
    mechanism: true,
    reason: true,
    literature: true,
  });

  // Display Settings (which attributes to show on cards)
  const [displaySettings, setDisplaySettings] = useState<Record<string, Record<string, boolean>>>({
    hypothesis: {
      description: true,
      status: true,
      conclusion: true,
      rawMaterials: true,
      tasks: true,
    },
    phenomenon: {
      description: true,
      source: true,
      tasks: true,
    },
    material: {
      description: true,
      quantity: true,
      tasks: true,
    },
    variable: {
      description: true,
      status: true,
      tasks: true,
    },
    mechanism: {
      description: true,
      tasks: true,
    },
    reason: {
      currentActivity: true,
      jumpReason: true,
      alert: true,
    },
    literature: {
      author: true,
      year: true,
      citation: true,
      keyInsights: true,
    }
  });

  // Global To-Do List (Project level tasks)
  const [projectTasks, setProjectTasks] = useState<Task[]>(project.todoList || []);
  const [newGlobalTask, setNewGlobalTask] = useState('');
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(project.bookmarks || []);
  const [isBookmarksOpen, setIsBookmarksOpen] = useState(false);

  const { fitView, setCenter, getNodes, getEdges, screenToFlowPosition } = useReactFlow();

  const handleSave = (stayOpen = true) => {
    onSave({
      ...project,
      nodes,
      edges,
      todoList: projectTasks,
      bookmarks,
      updatedAt: new Date().toISOString(),
    }, stayOpen);
  };

  const handleBack = () => {
    handleSave(false);
    onBack();
  };

  // Auto-save on unmount or beforeunload
  const latestState = React.useRef({ nodes, edges, projectTasks, project, bookmarks });
  useEffect(() => {
    latestState.current = { nodes, edges, projectTasks, project, bookmarks };
  }, [nodes, edges, projectTasks, project, bookmarks]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      const { nodes: n, edges: e, projectTasks: t, project: p, bookmarks: b } = latestState.current;
      onSave({
        ...p,
        nodes: n,
        edges: e,
        todoList: t,
        bookmarks: b,
        updatedAt: new Date().toISOString(),
      }, true);
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [onSave]);

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => addEdge({ 
        ...params, 
        type: 'custom',
        animated: true,
        reconnectable: true,
        data: {
          currentActivity: '',
          jumpReason: '',
          alert: ''
        }
      }, eds));
    },
    [setEdges],
  );

  const onReconnect = useCallback(
    (oldEdge: Edge, newConnection: Connection) => {
      setEdges((els) => reconnectEdge(oldEdge, newConnection, els));
    },
    [setEdges],
  );

  const handleAddLinkedNode = (sourceId: string, type?: NodeType) => {
    setSourceNodeId(sourceId);
    setInitialNodeType(type);
    setIsModalOpen(true);
  };

  // Folding Logic
  const handleCollapseIncoming = useCallback((nodeId: string) => {
    const findIncoming = (targetId: string, visited = new Set<string>()): string[] => {
      if (visited.has(targetId)) return [];
      visited.add(targetId);
      
      const incomingEdges = edges.filter(e => e.target === targetId);
      const sourceIds = incomingEdges.map(e => e.source);
      
      let allSources = [...sourceIds];
      sourceIds.forEach(id => {
        allSources = [...allSources, ...findIncoming(id, visited)];
      });
      
      return allSources;
    };

    const idsToHide = findIncoming(nodeId);
    setNodes(nds => nds.map(n => idsToHide.includes(n.id) ? { ...n, hidden: !n.hidden } : n));
    setEdges(eds => eds.map(e => (idsToHide.includes(e.source) || idsToHide.includes(e.target)) ? { ...e, hidden: !e.hidden } : e));
  }, [edges, setNodes, setEdges]);

  const handleCollapseOutgoing = useCallback((nodeId: string) => {
    const findOutgoing = (sourceId: string, visited = new Set<string>()): string[] => {
      if (visited.has(sourceId)) return [];
      visited.add(sourceId);
      
      const outgoingEdges = edges.filter(e => e.source === sourceId);
      const targetIds = outgoingEdges.map(e => e.target);
      
      let allTargets = [...targetIds];
      targetIds.forEach(id => {
        allTargets = [...allTargets, ...findOutgoing(id, visited)];
      });
      
      return allTargets;
    };

    const idsToHide = findOutgoing(nodeId);
    setNodes(nds => nds.map(n => idsToHide.includes(n.id) ? { ...n, hidden: !n.hidden } : n));
    setEdges(eds => eds.map(e => (idsToHide.includes(e.source) || idsToHide.includes(e.target)) ? { ...e, hidden: !e.hidden } : e));
  }, [edges, setNodes, setEdges]);

  const handleUpdateNode = useCallback((nodeId: string, data: Partial<NodeData>) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              ...data,
            },
          };
        }
        return node;
      })
    );
  }, [setNodes]);

  // Inject handlers and settings into node data
  useEffect(() => {
    setNodes(nds => nds.map(n => ({
      ...n,
      data: {
        ...n.data,
        onCollapseIncoming: handleCollapseIncoming,
        onCollapseOutgoing: handleCollapseOutgoing,
        onUpdateNode: handleUpdateNode,
        displaySettings: displaySettings[n.type as string] || {}
      }
    })));
  }, [handleCollapseIncoming, handleCollapseOutgoing, handleUpdateNode, displaySettings, setNodes]);

  const highlightPath = useCallback((nodeId: string | null) => {
    if (!nodeId) {
      setNodes((nds) => nds.map((n) => ({ 
        ...n, 
        zIndex: 0,
        data: { ...n.data, dimmed: false } 
      })));
      setEdges((eds) => eds.map((e) => ({ ...e, style: { stroke: '#b1b1b7', opacity: 1 } })));
      return;
    }

    const connectedEdgeIds = new Set<string>();
    const connectedNodeIds = new Set<string>();
    connectedNodeIds.add(nodeId);

    const queue = [nodeId];
    while (queue.length > 0) {
      const currentId = queue.shift()!;
      edges.forEach((e) => {
        if (e.source === currentId) {
          connectedEdgeIds.add(e.id);
          if (!connectedNodeIds.has(e.target)) {
            connectedNodeIds.add(e.target);
            queue.push(e.target);
          }
        }
        if (e.target === currentId) {
          connectedEdgeIds.add(e.id);
          if (!connectedNodeIds.has(e.source)) {
            connectedNodeIds.add(e.source);
            queue.push(e.source);
          }
        }
      });
    }

    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        zIndex: n.id === nodeId ? 1000 : (connectedNodeIds.has(n.id) ? 10 : 0),
        data: {
          ...n.data,
          dimmed: !connectedNodeIds.has(n.id),
        },
      }))
    );

    setEdges((eds) =>
      eds.map((e) => ({
        ...e,
        style: {
          stroke: connectedEdgeIds.has(e.id) ? '#4f46e5' : '#e2e8f0',
          opacity: connectedEdgeIds.has(e.id) ? 1 : 0.2,
          strokeWidth: connectedEdgeIds.has(e.id) ? 2 : 1,
        },
      }))
    );
  }, [edges, setNodes, setEdges]);

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
    setIsDetailsOpen(true);
    highlightPath(node.id);
  }, [highlightPath]);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setIsDetailsOpen(false);
    highlightPath(null);
  }, [highlightPath]);

  const onLayout = useCallback(() => {
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      nodes,
      edges
    );
    setNodes([...layoutedNodes]);
    setEdges([...layoutedEdges]);
  }, [nodes, edges, setNodes, setEdges]);

  const onGroupByMechanism = useCallback(() => {
    const mechanisms = Array.from(new Set(
      nodes
        .filter(n => n.type === 'hypothesis' && (n.data as unknown as NodeData).mechanism)
        .map(n => (n.data as unknown as NodeData).mechanism!)
    ));

    if (mechanisms.length === 0) return;

    const mechanismGroups: Node[] = mechanisms.map((mech, index) => ({
      id: `group-${mech}`,
      type: 'group',
      position: { x: index * 400, y: 0 },
      style: {
        width: 350,
        height: 600,
        backgroundColor: 'rgba(240, 244, 255, 0.5)',
        border: '2px dashed #6366f1',
        borderRadius: '12px',
      },
      data: { label: `${mech} Mechanism` },
      zIndex: -1,
    }));

    const newNodes = nodes.map(node => {
      const data = node.data as unknown as NodeData;
      if (node.type === 'hypothesis' && data.mechanism) {
        return {
          ...node,
          parentId: `group-${data.mechanism}`,
          extent: 'parent' as const,
          position: { x: 20, y: 60 + (Math.random() * 400) },
        };
      }
      return node;
    });

    const nonGroupNodes = newNodes.filter(n => n.type !== 'group');
    setNodes([...mechanismGroups, ...nonGroupNodes]);
    
  }, [nodes, setNodes]);

  const handleAddNode = (data: any) => {
    let position = { x: 0, y: 0 };
    
    if (sourceNodeId) {
      const sourceNode = nodes.find(n => n.id === sourceNodeId);
      if (sourceNode) {
        position = { 
          x: sourceNode.position.x + (Math.random() * 100 - 50), 
          y: sourceNode.position.y + 150 
        };
      }
    } else if (selectedNodeId) {
      const selectedNode = nodes.find(n => n.id === selectedNodeId);
      if (selectedNode) {
        position = { 
          x: selectedNode.position.x + 300, 
          y: selectedNode.position.y 
        };
      }
    } else {
      // Center of the screen
      const domNode = document.querySelector('.react-flow__pane');
      if (domNode) {
        const rect = domNode.getBoundingClientRect();
        position = screenToFlowPosition({
          x: rect.width / 2,
          y: rect.height / 2,
        });
      } else {
        position = { x: Math.random() * 500 + 100, y: Math.random() * 500 + 100 };
      }
    }

    const newNode: Node = {
      id: uuidv4(),
      type: data.type,
      position,
      data: { ...data },
    };
    setNodes((nds) => nds.concat(newNode));

    if (sourceNodeId) {
      setEdges((eds) => addEdge({
        id: `e-${sourceNodeId}-${newNode.id}`,
        source: sourceNodeId,
        target: newNode.id,
        type: 'custom',
        animated: true,
        reconnectable: true,
        data: {
          currentActivity: '',
          jumpReason: '',
          alert: ''
        }
      }, eds));
      setSourceNodeId(null);
      setInitialNodeType(undefined);
    }
    
    // Select the new node so it comes to the front and gets highlighted
    setTimeout(() => {
      setSelectedNodeId(newNode.id);
      setIsDetailsOpen(true);
      highlightPath(newNode.id);
    }, 50);
  };

  const handleDeleteNode = useCallback(() => {
    if (selectedNodeId) {
      setNodes((nds) => nds.filter((n) => n.id !== selectedNodeId));
      setEdges((eds) => eds.filter((e) => e.source !== selectedNodeId && e.target !== selectedNodeId));
      setSelectedNodeId(null);
      setIsDetailsOpen(false);
      highlightPath(null);
    }
  }, [selectedNodeId, setNodes, setEdges, highlightPath]);

  const selectedNodeData = useMemo(() => {
    const node = nodes.find(n => n.id === selectedNodeId);
    if (!node) return null;
    return { ...node.data, id: node.id } as NodeData & { id: string };
  }, [nodes, selectedNodeId]);

  const relatedNodes = useMemo(() => {
    if (!selectedNodeId) return undefined;
    
    const incomers = getIncomers(
      { id: selectedNodeId } as Node,
      nodes,
      edges
    );
    const outgoers = getOutgoers(
      { id: selectedNodeId } as Node,
      nodes,
      edges
    );

    return {
      incoming: incomers.map(n => ({ ...n.data, id: n.id } as NodeData & { id: string })),
      outgoing: outgoers.map(n => ({ ...n.data, id: n.id } as NodeData & { id: string })),
    };
  }, [nodes, edges, selectedNodeId]);

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ 
      name: project.name,
      description: project.description,
      nodes, 
      edges 
    }, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${project.name.replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleExportMarkdown = () => {
    let md = `# ${project.name}\nGenerated on ${new Date().toLocaleString()}\n\n`;
    if (project.description) md += `> ${project.description}\n\n`;
    
    md += `## Summary\n- Total Nodes: ${nodes.length}\n- Hypotheses: ${nodes.filter(n => n.type === 'hypothesis').length}\n- Phenomena: ${nodes.filter(n => n.type === 'phenomenon').length}\n\n`;

    md += `## Nodes\n\n`;
    nodes.forEach(node => {
      const d = node.data as unknown as NodeData;
      md += `### ${d.label} (${d.type})\n`;
      if (d.description) md += `**Description**: ${d.description}\n\n`;
      if (d.status) md += `**Status**: ${d.status}\n\n`;
      if (d.conclusion) md += `**Conclusion**: ${d.conclusion}\n\n`;
      if (d.markdownContent) md += `**Notes**:\n${d.markdownContent}\n\n`;
      
      const outgoers = getOutgoers(node, nodes, edges);
      if (outgoers.length > 0) {
        md += `**Leads to**:\n`;
        outgoers.forEach(out => {
          md += `- ${out.data.label} (${out.type})\n`;
        });
        md += `\n`;
      }
      md += `---\n\n`;
    });

    const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(md);
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${project.name.replace(/\s+/g, '_')}.md`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleDecomposeNode = useCallback((nodeId: string) => {
    const parentNode = nodes.find(n => n.id === nodeId);
    if (!parentNode) return;

    setNodes(nds => nds.map(n => {
      if (n.id === nodeId) {
        return {
          ...n,
          data: { ...n.data, status: 'decomposed' }
        };
      }
      return n;
    }));

    const sub1Id = uuidv4();
    const sub2Id = uuidv4();
    
    const sub1: Node = {
      id: sub1Id,
      type: 'variable',
      position: { x: parentNode.position.x + 100, y: parentNode.position.y + 150 },
      data: {
        label: `${parentNode.data.label} (Sub 1)`,
        type: 'variable',
        description: `Decomposed from ${parentNode.data.label}`,
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
    };

    const sub2: Node = {
      id: sub2Id,
      type: 'variable',
      position: { x: parentNode.position.x - 100, y: parentNode.position.y + 150 },
      data: {
        label: `${parentNode.data.label} (Sub 2)`,
        type: 'variable',
        description: `Decomposed from ${parentNode.data.label}`,
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
    };

    setNodes(nds => [...nds, sub1, sub2]);

    const newEdges: Edge[] = [
      { 
        id: `e-${nodeId}-${sub1Id}`, 
        source: nodeId, 
        target: sub1Id, 
        type: 'custom',
        animated: true, 
        reconnectable: true,
        style: { strokeDasharray: '5,5' },
        data: { currentActivity: '', jumpReason: '', alert: '' }
      },
      { 
        id: `e-${nodeId}-${sub2Id}`, 
        source: nodeId, 
        target: sub2Id, 
        type: 'custom',
        animated: true, 
        reconnectable: true,
        style: { strokeDasharray: '5,5' },
        data: { currentActivity: '', jumpReason: '', alert: '' }
      },
    ];

    setEdges(eds => [...eds, ...newEdges]);
  }, [nodes, setNodes, setEdges]);

  const mechanismNodes = useMemo(() => 
    nodes.filter(n => n.type === 'mechanism').map(n => ({ id: n.id, label: (n.data as any).label })),
  [nodes]);

  // Filtered nodes for rendering
  const filteredNodes = useMemo(() => {
    return nodes.filter(n => visibleTypes[n.type as NodeType] !== false);
  }, [nodes, visibleTypes]);

  // Global Task Management
  const allTasks = useMemo(() => {
    const nodeTasks = nodes.flatMap(n => {
      const d = n.data as unknown as NodeData;
      return (d.tasks || [])
        .filter(t => t.syncedToGlobal)
        .map(t => ({ ...t, sourceLabel: d.label, sourceId: n.id }));
    });
    
    const pTasks = projectTasks.map(t => ({ ...t, sourceLabel: 'Project', sourceId: 'project' }));
    
    return [...pTasks, ...nodeTasks];
  }, [nodes, projectTasks]);

  const handleAddGlobalTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGlobalTask.trim()) {
      setProjectTasks(prev => [...prev, { id: uuidv4(), text: newGlobalTask.trim(), completed: false }]);
      setNewGlobalTask('');
    }
  };

  const handleToggleGlobalTask = (taskId: string, sourceId: string) => {
    if (sourceId === 'project') {
      setProjectTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
    } else {
      // Update node task
      setNodes(nds => nds.map(n => {
        if (n.id === sourceId) {
          const d = n.data as unknown as NodeData;
          return {
            ...n,
            data: {
              ...d,
              tasks: d.tasks?.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t)
            }
          };
        }
        return n;
      }));
    }
  };

  // Task Funnel Stats
  const taskStats = useMemo(() => {
    const total = allTasks.length;
    const completed = allTasks.filter(t => t.completed).length;
    const pending = total - completed;
    return { total, completed, pending };
  }, [allTasks]);

  const handleTimelineSelect = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      setCenter(node.position.x, node.position.y, { zoom: 1.2, duration: 800 });
      setSelectedNodeId(nodeId);
      highlightPath(nodeId);
    }
  };

  const handleLinkNode = (sourceId: string, targetId: string) => {
    // Check if edge already exists
    const exists = edges.some(e => e.source === sourceId && e.target === targetId);
    if (exists) return;

    // Check for self-loop
    if (sourceId === targetId) return;

    setEdges((eds) => addEdge({
      id: `e-${sourceId}-${targetId}`,
      source: sourceId,
      target: targetId,
      type: 'custom',
      animated: true,
      reconnectable: true,
      data: {
        currentActivity: '',
        jumpReason: '',
        alert: ''
      }
    }, eds));
  };

  return (
    <div className="h-full w-full bg-slate-50 relative">
      <ReactFlow
        nodes={filteredNodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onReconnect={onReconnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        panOnDrag={!isSelectMode}
        selectionOnDrag={isSelectMode}
        selectionMode={SelectionMode.Partial}
        minZoom={0.05}
        maxZoom={5}
        fitView
        className="bg-slate-50"
      >
        <Background gap={20} color="#e2e8f0" />
        <Controls showInteractive={false} className="!bg-white !border-slate-200 !shadow-lg !rounded-lg overflow-hidden" />
        
        <Panel position="top-left" className="m-4">
          <div className="flex flex-col gap-2">
            <div className="bg-white p-1 rounded-lg shadow-md border border-slate-200 flex flex-col gap-1">
              <button
                onClick={handleBack}
                className="p-2 hover:bg-slate-100 text-slate-600 rounded-md transition-colors mb-1 border-b border-slate-100"
                title="Back to Dashboard"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleSave}
                className="p-2 hover:bg-emerald-50 text-slate-600 hover:text-emerald-600 rounded-md transition-colors"
                title="Save Project"
              >
                <Save className="w-5 h-5" />
              </button>
              <div className="h-px bg-slate-100 my-1" />
              <button
                onClick={() => setIsModalOpen(true)}
                className="p-2 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-md transition-colors tooltip-trigger"
                title="Add Node"
              >
                <Plus className="w-5 h-5" />
              </button>
              <div className="h-px bg-slate-100 my-1" />
              <button
                onClick={() => setIsSelectMode(false)}
                className={cn("p-2 rounded-md transition-colors", !isSelectMode ? "bg-indigo-100 text-indigo-700" : "hover:bg-indigo-50 text-slate-600 hover:text-indigo-600")}
                title="Pan Tool (Hand)"
              >
                <Hand className="w-5 h-5" />
              </button>
              <button
                onClick={() => setIsSelectMode(true)}
                className={cn("p-2 rounded-md transition-colors", isSelectMode ? "bg-indigo-100 text-indigo-700" : "hover:bg-indigo-50 text-slate-600 hover:text-indigo-600")}
                title="Select Tool (Box Selection)"
              >
                <MousePointer2 className="w-5 h-5" />
              </button>
              <div className="h-px bg-slate-100 my-1" />
              <button
                onClick={onLayout}
                className="p-2 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-md transition-colors"
                title="Auto Layout"
              >
                <Layout className="w-5 h-5" />
              </button>
              <button
                onClick={onGroupByMechanism}
                className="p-2 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-md transition-colors"
                title="Group by Mechanism"
              >
                <Group className="w-5 h-5" />
              </button>
              <button
                onClick={() => setIsBookmarksOpen(!isBookmarksOpen)}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  isBookmarksOpen ? "bg-indigo-100 text-indigo-700" : "hover:bg-indigo-50 text-slate-600 hover:text-indigo-600"
                )}
                title="Map Bookmarks"
              >
                <MapPin className="w-5 h-5" />
              </button>
              <button
                onClick={() => setIsTimelineOpen(!isTimelineOpen)}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  isTimelineOpen ? "bg-indigo-100 text-indigo-700" : "hover:bg-indigo-50 text-slate-600 hover:text-indigo-600"
                )}
                title="Toggle Timeline"
              >
                <History className="w-5 h-5" />
              </button>
              <div className="h-px bg-slate-100 my-1" />
              <button
                onClick={handleExportJSON}
                className="p-2 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-md transition-colors"
                title="Export JSON"
              >
                <FileJson className="w-5 h-5" />
              </button>
              <button
                onClick={handleExportMarkdown}
                className="p-2 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-md transition-colors"
                title="Export Markdown"
              >
                <FileText className="w-5 h-5" />
              </button>
            </div>
            
            {/* Filter Controls */}
            <div className="bg-white p-2 rounded-lg shadow-md border border-slate-200">
              <div className="flex items-center justify-between mb-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                  <Filter className="w-3 h-3" /> Filters
                </div>
                <button
                  onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                  className={cn(
                    "p-1 rounded transition-colors",
                    isSettingsOpen ? "bg-indigo-100 text-indigo-700" : "hover:bg-indigo-50 text-slate-400 hover:text-indigo-600"
                  )}
                  title="Card Display Settings"
                >
                  <Settings className="w-3 h-3" />
                </button>
              </div>
              <div className="flex flex-col gap-1">
                {(['phenomenon', 'hypothesis', 'mechanism', 'reason', 'literature'] as NodeType[]).map(type => (
                  <button
                    key={type}
                    onClick={() => setVisibleTypes(prev => ({ ...prev, [type]: !prev[type] }))}
                    className={cn(
                      "flex items-center justify-between text-xs px-2 py-1 rounded transition-colors",
                      visibleTypes[type] ? "bg-slate-100 text-slate-700" : "text-slate-400 hover:bg-slate-50"
                    )}
                  >
                    <span className="capitalize">{type}</span>
                    {visibleTypes[type] ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Display Settings Panel */}
            {isSettingsOpen && (
              <div className="bg-white p-3 rounded-lg shadow-md border border-slate-200 w-64 mt-2 flex flex-col max-h-[60vh]">
                <div className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-1">
                    <Settings className="w-3 h-3" /> Card Attributes
                  </div>
                  <button 
                    onClick={() => setIsSettingsOpen(false)}
                    className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 bg-indigo-50 px-2 py-1 rounded"
                  >
                    <Save className="w-3 h-3" /> Save
                  </button>
                </div>
                <div className="space-y-3 overflow-y-auto flex-1 pr-2 pb-2">
                  {Object.entries(displaySettings).map(([type, settings]) => (
                    <div key={type}>
                      <div className="text-xs font-semibold text-slate-700 capitalize mb-1 border-b border-slate-100 pb-1">{type}</div>
                      <div className="space-y-1 pl-1">
                        {Object.entries(settings).map(([key, enabled]) => (
                          <label key={key} className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer hover:text-indigo-600">
                            <input 
                              type="checkbox"
                              checked={enabled}
                              onChange={() => setDisplaySettings(prev => ({
                                ...prev,
                                [type]: {
                                  ...prev[type],
                                  [key]: !enabled
                                }
                              }))}
                              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3 h-3"
                            />
                            <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Panel>

        <Panel position="top-center" className="m-4">
          <div className="bg-white/80 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-slate-200 text-sm font-medium text-slate-600">
            {project.name}
          </div>
        </Panel>

        {/* Global To-Do List Panel */}
        <Panel position="top-right" className="m-4">
           <div className={cn(
             "bg-white rounded-lg shadow-xl border border-slate-200 transition-all duration-300 overflow-hidden flex flex-col",
             isTodoListOpen ? "w-80 h-[500px]" : "w-40 h-10"
           )}>
             <div 
               className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between cursor-pointer"
               onClick={() => setIsTodoListOpen(!isTodoListOpen)}
             >
               <div className="flex items-center gap-2 font-semibold text-slate-700 text-sm">
                 <ListTodo className="w-4 h-4" />
                 <span>To-Do List</span>
               </div>
               {isTodoListOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
             </div>

             {isTodoListOpen && (
               <div className="flex-1 flex flex-col overflow-hidden">
                 {/* Task Funnel / Stats */}
                 <div className="grid grid-cols-3 gap-1 p-2 border-b border-slate-100 bg-white">
                   <div className="text-center p-1 bg-slate-50 rounded">
                     <div className="text-xs text-slate-400">Total</div>
                     <div className="font-bold text-slate-700">{taskStats.total}</div>
                   </div>
                   <div className="text-center p-1 bg-emerald-50 rounded">
                     <div className="text-xs text-emerald-400">Done</div>
                     <div className="font-bold text-emerald-700">{taskStats.completed}</div>
                   </div>
                   <div className="text-center p-1 bg-amber-50 rounded">
                     <div className="text-xs text-amber-400">Pending</div>
                     <div className="font-bold text-amber-700">{taskStats.pending}</div>
                   </div>
                 </div>

                 <div className="flex-1 overflow-y-auto p-3 space-y-2">
                   {allTasks.sort((a, b) => (a.completed === b.completed ? 0 : a.completed ? 1 : -1)).map(task => (
                     <div key={task.id} className={cn("flex items-start gap-2 text-xs group p-2 rounded hover:bg-slate-50", task.completed && "opacity-60")}>
                       <button 
                         onClick={() => handleToggleGlobalTask(task.id, (task as any).sourceId)}
                         className="mt-0.5 text-slate-400 hover:text-indigo-600"
                       >
                         {task.completed ? <CheckSquare className="w-4 h-4 text-emerald-500" /> : <Square className="w-4 h-4" />}
                       </button>
                       <div className="flex-1">
                         <div className={cn("text-slate-700 break-words", task.completed && "line-through")}>{task.text}</div>
                         <div className="text-[10px] text-slate-400 mt-0.5">From: {(task as any).sourceLabel}</div>
                       </div>
                     </div>
                   ))}
                   {allTasks.length === 0 && (
                     <div className="text-center text-slate-400 text-xs py-4">No tasks yet.</div>
                   )}
                 </div>

                 <div className="p-3 border-t border-slate-100 bg-slate-50">
                   <form onSubmit={handleAddGlobalTask} className="flex gap-2">
                     <input
                       type="text"
                       value={newGlobalTask}
                       onChange={(e) => setNewGlobalTask(e.target.value)}
                       placeholder="Add project task..."
                       className="flex-1 text-xs border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-indigo-500"
                     />
                     <button type="submit" className="p-1.5 bg-indigo-500 text-white rounded hover:bg-indigo-600">
                       <Plus className="w-4 h-4" />
                     </button>
                   </form>
                 </div>
               </div>
             )}
           </div>
        </Panel>
      </ReactFlow>

      <AddNodeModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSourceNodeId(null);
          setInitialNodeType(undefined);
        }}
        onAdd={handleAddNode}
        initialType={initialNodeType}
      />

      <NodeDetailsPanel
        data={selectedNodeData}
        relatedNodes={relatedNodes}
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
        }}
        onDelete={handleDeleteNode}
        onSelectNode={(id) => {
          setSelectedNodeId(id);
          highlightPath(id);
        }}
        onDecompose={handleDecomposeNode}
        onUpdate={handleUpdateNode}
        onAddLinkedNode={handleAddLinkedNode}
        onLinkNode={handleLinkNode}
        availableMechanisms={mechanismNodes}
        allNodes={nodes.map(n => ({ id: n.id, label: (n.data as any).label, type: n.type as NodeType }))}
      />

      <Timeline
        nodes={nodes.map(n => n.data as unknown as NodeData & { id: string }).map(n => ({ ...n, id: n.id }))}
        isOpen={isTimelineOpen}
        onClose={() => setIsTimelineOpen(false)}
        onSelectNode={handleTimelineSelect}
      />

      <BookmarksPanel
        bookmarks={bookmarks}
        onUpdateBookmarks={setBookmarks}
        nodes={nodes}
        isOpen={isBookmarksOpen}
        onClose={() => setIsBookmarksOpen(false)}
      />
    </div>
  );
}
