import { create } from "zustand";

interface UIStoreState {
  selectedElementId: string | null;
  selectedElementType: "node" | "link" | "application" | null;

  // Panel visibility
  showProjectTree: boolean;
  showProperties: boolean;
  showBottomPanel: boolean;

  // Canvas
  cursorPosition: { x: number; y: number } | null;

  // Bottom panel
  activeBottomTab: "script" | "console" | "results" | "validation";

  // Theme
  theme: "dark" | "light";
}

interface UIStoreActions {
  selectElement: (id: string | null, type?: "node" | "link" | "application" | null) => void;
  clearSelection: () => void;

  toggleProjectTree: () => void;
  toggleProperties: () => void;
  toggleBottomPanel: () => void;

  setCursorPosition: (pos: { x: number; y: number } | null) => void;
  setActiveBottomTab: (tab: UIStoreState["activeBottomTab"]) => void;
  setTheme: (theme: "dark" | "light") => void;
}

type UIStore = UIStoreState & UIStoreActions;

export const useUIStore = create<UIStore>((set) => ({
  selectedElementId: null,
  selectedElementType: null,

  showProjectTree: true,
  showProperties: true,
  showBottomPanel: true,

  cursorPosition: null,
  activeBottomTab: "script",
  theme: "dark",

  selectElement: (id, type = null) =>
    set({ selectedElementId: id, selectedElementType: type }),

  clearSelection: () =>
    set({ selectedElementId: null, selectedElementType: null }),

  toggleProjectTree: () =>
    set((state) => ({ showProjectTree: !state.showProjectTree })),

  toggleProperties: () =>
    set((state) => ({ showProperties: !state.showProperties })),

  toggleBottomPanel: () =>
    set((state) => ({ showBottomPanel: !state.showBottomPanel })),

  setCursorPosition: (pos) => set({ cursorPosition: pos }),

  setActiveBottomTab: (tab) => set({ activeBottomTab: tab }),

  setTheme: (theme) => set({ theme }),
}));
