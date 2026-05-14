import { useEffect } from "react";
import {
  FilePlus,
  FolderOpen,
  Save,
  Undo2,
  Redo2,
  Play,
  Square,
  ZoomIn,
  ZoomOut,
  Maximize,
  Grid3x3,
  Settings,
} from "lucide-react";
import { useProjectStore } from "../../store/useProjectStore";
import {
  openProjectFile,
  saveProjectFile,
  saveProjectAs,
} from "../../utils/projectFiles";

function ToolbarButton({
  icon: Icon,
  label,
  onClick,
  disabled = false,
}: {
  icon: React.ElementType;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      className="flex items-center justify-center w-7 h-7 rounded-none
                 text-text-secondary hover:text-text-bright hover:bg-bg-hover
                 disabled:opacity-30 disabled:cursor-not-allowed
                 transition-colors"
      onClick={onClick}
      disabled={disabled}
      title={label}
    >
      <Icon size={16} />
    </button>
  );
}

function Separator() {
  return <div className="w-px h-5 bg-border mx-1" />;
}

export function Toolbar() {
  const newProject = useProjectStore((s) => s.newProject);
  const setProject = useProjectStore((s) => s.setProject);
  const setFilePath = useProjectStore((s) => s.setFilePath);
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);
  const canUndo = useProjectStore((s) => s.canUndo());
  const canRedo = useProjectStore((s) => s.canRedo());

  const handleNew = () => {
    console.log("[Toolbar] New clicked");
    const { isDirty } = useProjectStore.getState();
    if (isDirty && !confirm("Discard unsaved changes?")) return;
    newProject();
    console.log("[Toolbar] newProject() dispatched");
  };

  const handleOpen = async () => {
    console.log("[Toolbar] Open clicked");
    try {
      const result = await openProjectFile();
      console.log("[Toolbar] Open result:", result?.path ?? "(cancelled)");
      if (!result) return;
      setProject(result.project);
      setFilePath(result.path);
    } catch (e) {
      console.error("[Toolbar] Open failed:", e);
      alert(`Failed to open project: ${e instanceof Error ? e.message : e}`);
    }
  };

  const handleSave = async () => {
    console.log("[Toolbar] Save clicked");
    try {
      const { project, filePath } = useProjectStore.getState();
      const saved = await saveProjectFile(project, filePath);
      console.log("[Toolbar] Save result:", saved ?? "(cancelled)");
      if (saved) {
        setFilePath(saved);
        useProjectStore.setState({ isDirty: false });
      }
    } catch (e) {
      console.error("[Toolbar] Save failed:", e);
      alert(`Failed to save: ${e instanceof Error ? e.message : e}`);
    }
  };

  const handleSaveAs = async () => {
    console.log("[Toolbar] Save As clicked");
    try {
      const { project } = useProjectStore.getState();
      const saved = await saveProjectAs(project);
      console.log("[Toolbar] Save As result:", saved ?? "(cancelled)");
      if (saved) {
        setFilePath(saved);
        useProjectStore.setState({ isDirty: false });
      }
    } catch (e) {
      console.error("[Toolbar] Save As failed:", e);
      alert(`Failed to save: ${e instanceof Error ? e.message : e}`);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const k = e.key.toLowerCase();
      if (k === "n") {
        e.preventDefault();
        handleNew();
      } else if (k === "o") {
        e.preventDefault();
        handleOpen();
      } else if (k === "s") {
        e.preventDefault();
        if (e.shiftKey) handleSaveAs();
        else handleSave();
      } else if (k === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((k === "z" && e.shiftKey) || k === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex items-center h-9 px-2 bg-bg-tertiary border-b border-border gap-0.5 shrink-0">
      <ToolbarButton icon={FilePlus} label="New Project (Cmd+N)" onClick={handleNew} />
      <ToolbarButton icon={FolderOpen} label="Open Project (Cmd+O)" onClick={handleOpen} />
      <ToolbarButton icon={Save} label="Save (Cmd+S)" onClick={handleSave} />

      <Separator />

      <ToolbarButton
        icon={Undo2}
        label="Undo (Cmd+Z)"
        onClick={undo}
        disabled={!canUndo}
      />
      <ToolbarButton
        icon={Redo2}
        label="Redo (Cmd+Shift+Z)"
        onClick={redo}
        disabled={!canRedo}
      />

      <Separator />

      <ToolbarButton icon={Play} label="Run Simulation (F5)" disabled />
      <ToolbarButton icon={Square} label="Stop Simulation" disabled />

      <Separator />

      <ToolbarButton icon={ZoomIn} label="Zoom In" disabled />
      <ToolbarButton icon={ZoomOut} label="Zoom Out" disabled />
      <ToolbarButton icon={Maximize} label="Fit to Window" disabled />
      <ToolbarButton icon={Grid3x3} label="Toggle Grid" disabled />

      <Separator />

      <ToolbarButton icon={Settings} label="Settings" disabled />

      <div className="flex-1 text-center text-text-muted text-xs select-none">
        NS-3 GUI Simulator
      </div>
    </div>
  );
}
