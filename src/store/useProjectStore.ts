import { create } from "zustand";
import type {
  SimProject,
  SimNode,
  SimLink,
  SimApplication,
  SimulationConfig,
} from "../models/types";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function defaultConfig(): SimulationConfig {
  return {
    duration: 10.0,
    seed: 1,
    runNumber: 1,
    enablePcap: false,
    enableAsciiTrace: false,
    enableFlowMonitor: false,
    enableNetAnim: false,
    coordinateScale: 1.0,
    ns3InstallPath: "",
    outputDirectory: "./output",
  };
}

function defaultProject(): SimProject {
  return {
    version: "1.0.0",
    name: "Untitled Project",
    description: "",
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
    nodes: [],
    links: [],
    applications: [],
    config: defaultConfig(),
  };
}

// Undo/redo snapshot
interface Snapshot {
  nodes: SimNode[];
  links: SimLink[];
  applications: SimApplication[];
}

interface ProjectStoreState {
  project: SimProject;
  filePath: string | null;
  isDirty: boolean;

  // Undo/redo
  undoStack: Snapshot[];
  redoStack: Snapshot[];
}

interface ProjectStoreActions {
  // Project
  newProject: () => void;
  setProject: (project: SimProject) => void;
  setFilePath: (path: string | null) => void;
  updateProjectMeta: (meta: Partial<Pick<SimProject, "name" | "description">>) => void;

  // Nodes
  addNode: (node: Omit<SimNode, "id">) => string;
  removeNode: (id: string) => void;
  updateNode: (id: string, updates: Partial<SimNode>) => void;

  // Links
  addLink: (link: Omit<SimLink, "id">) => string;
  removeLink: (id: string) => void;
  updateLink: (id: string, updates: Partial<SimLink>) => void;

  // Applications
  addApplication: (app: Omit<SimApplication, "id">) => string;
  removeApplication: (id: string) => void;
  updateApplication: (id: string, updates: Partial<SimApplication>) => void;

  // Config
  updateConfig: (updates: Partial<SimulationConfig>) => void;

  // Undo/redo
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

type ProjectStore = ProjectStoreState & ProjectStoreActions;

function takeSnapshot(project: SimProject): Snapshot {
  return {
    nodes: JSON.parse(JSON.stringify(project.nodes)),
    links: JSON.parse(JSON.stringify(project.links)),
    applications: JSON.parse(JSON.stringify(project.applications)),
  };
}

export const useProjectStore = create<ProjectStore>((set, get) => {
  function pushUndo() {
    const { project, undoStack } = get();
    const snapshot = takeSnapshot(project);
    set({
      undoStack: [...undoStack.slice(-50), snapshot],
      redoStack: [],
    });
  }

  function markDirty() {
    set((state) => ({
      isDirty: true,
      project: {
        ...state.project,
        modifiedAt: new Date().toISOString(),
      },
    }));
  }

  return {
    project: defaultProject(),
    filePath: null,
    isDirty: false,
    undoStack: [],
    redoStack: [],

    // Project
    newProject: () => {
      set({
        project: defaultProject(),
        filePath: null,
        isDirty: false,
        undoStack: [],
        redoStack: [],
      });
    },

    setProject: (project) => {
      set({
        project,
        isDirty: false,
        undoStack: [],
        redoStack: [],
      });
    },

    setFilePath: (path) => set({ filePath: path }),

    updateProjectMeta: (meta) => {
      set((state) => ({
        project: { ...state.project, ...meta },
        isDirty: true,
      }));
    },

    // Nodes
    addNode: (nodeData) => {
      pushUndo();
      const id = generateId();
      const node: SimNode = { ...nodeData, id };
      set((state) => ({
        project: {
          ...state.project,
          nodes: [...state.project.nodes, node],
        },
      }));
      markDirty();
      return id;
    },

    removeNode: (id) => {
      pushUndo();
      set((state) => ({
        project: {
          ...state.project,
          nodes: state.project.nodes.filter((n) => n.id !== id),
          links: state.project.links.filter(
            (l) => l.source !== id && l.target !== id
          ),
          applications: state.project.applications.filter(
            (a) => a.nodeId !== id && a.targetNodeId !== id
          ),
        },
      }));
      markDirty();
    },

    updateNode: (id, updates) => {
      pushUndo();
      set((state) => ({
        project: {
          ...state.project,
          nodes: state.project.nodes.map((n) =>
            n.id === id ? { ...n, ...updates } : n
          ),
        },
      }));
      markDirty();
    },

    // Links
    addLink: (linkData) => {
      pushUndo();
      const id = generateId();
      const link: SimLink = { ...linkData, id };
      set((state) => ({
        project: {
          ...state.project,
          links: [...state.project.links, link],
        },
      }));
      markDirty();
      return id;
    },

    removeLink: (id) => {
      pushUndo();
      set((state) => ({
        project: {
          ...state.project,
          links: state.project.links.filter((l) => l.id !== id),
        },
      }));
      markDirty();
    },

    updateLink: (id, updates) => {
      pushUndo();
      set((state) => ({
        project: {
          ...state.project,
          links: state.project.links.map((l) =>
            l.id === id ? { ...l, ...updates } : l
          ),
        },
      }));
      markDirty();
    },

    // Applications
    addApplication: (appData) => {
      pushUndo();
      const id = generateId();
      const app: SimApplication = { ...appData, id };
      set((state) => ({
        project: {
          ...state.project,
          applications: [...state.project.applications, app],
        },
      }));
      markDirty();
      return id;
    },

    removeApplication: (id) => {
      pushUndo();
      set((state) => ({
        project: {
          ...state.project,
          applications: state.project.applications.filter((a) => a.id !== id),
        },
      }));
      markDirty();
    },

    updateApplication: (id, updates) => {
      pushUndo();
      set((state) => ({
        project: {
          ...state.project,
          applications: state.project.applications.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        },
      }));
      markDirty();
    },

    // Config
    updateConfig: (updates) => {
      pushUndo();
      set((state) => ({
        project: {
          ...state.project,
          config: { ...state.project.config, ...updates },
        },
      }));
      markDirty();
    },

    // Undo/redo
    undo: () => {
      const { undoStack, project } = get();
      if (undoStack.length === 0) return;

      const snapshot = undoStack[undoStack.length - 1];
      const currentSnapshot = takeSnapshot(project);

      set((state) => ({
        undoStack: state.undoStack.slice(0, -1),
        redoStack: [...state.redoStack, currentSnapshot],
        project: {
          ...state.project,
          nodes: snapshot.nodes,
          links: snapshot.links,
          applications: snapshot.applications,
        },
        isDirty: true,
      }));
    },

    redo: () => {
      const { redoStack, project } = get();
      if (redoStack.length === 0) return;

      const snapshot = redoStack[redoStack.length - 1];
      const currentSnapshot = takeSnapshot(project);

      set((state) => ({
        redoStack: state.redoStack.slice(0, -1),
        undoStack: [...state.undoStack, currentSnapshot],
        project: {
          ...state.project,
          nodes: snapshot.nodes,
          links: snapshot.links,
          applications: snapshot.applications,
        },
        isDirty: true,
      }));
    },

    canUndo: () => get().undoStack.length > 0,
    canRedo: () => get().redoStack.length > 0,
  };
});
