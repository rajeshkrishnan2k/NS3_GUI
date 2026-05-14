import { useProjectStore } from "../../store/useProjectStore";
import { useUIStore } from "../../store/useUIStore";

export function StatusBar() {
  const project = useProjectStore((s) => s.project);
  const isDirty = useProjectStore((s) => s.isDirty);
  const cursorPosition = useUIStore((s) => s.cursorPosition);

  return (
    <div className="flex items-center h-6 px-3 bg-bg-tertiary border-t border-border text-xs text-text-muted shrink-0 gap-4 select-none">
      <span className="text-accent">{isDirty ? "Modified" : "Ready"}</span>
      <span>Nodes: {project.nodes.length}</span>
      <span>Links: {project.links.length}</span>
      <span>Apps: {project.applications.length}</span>
      <span>Sim: {project.config.duration}s</span>
      <div className="flex-1" />
      <span>
        {cursorPosition
          ? `Cursor: (${cursorPosition.x}, ${cursorPosition.y}) m`
          : "Cursor: --"}
      </span>
    </div>
  );
}
