import { ChevronDown, ChevronRight, Boxes } from "lucide-react";
import { useState } from "react";

function TreeSection({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children?: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div>
      <button
        className="flex items-center gap-1 w-full px-2 py-1 text-left
                   text-text-secondary hover:text-text-bright hover:bg-bg-hover
                   transition-colors text-xs"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        <span className="font-medium">{title}</span>
        <span className="text-text-muted ml-auto">({count})</span>
      </button>
      {expanded && children && <div className="ml-3">{children}</div>}
    </div>
  );
}

export function ProjectTree() {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-1.5 px-3 h-8 border-b border-border shrink-0">
        <Boxes size={14} className="text-accent" />
        <span className="text-xs font-medium text-text-bright uppercase tracking-wider">
          Project
        </span>
      </div>

      {/* Tree content */}
      <div className="flex-1 overflow-y-auto py-1">
        <TreeSection title="Nodes" count={0}>
          <div className="px-2 py-2 text-text-muted text-xs italic">
            No nodes yet. Drag from palette below.
          </div>
        </TreeSection>
        <TreeSection title="Links" count={0}>
          <div className="px-2 py-2 text-text-muted text-xs italic">
            No links yet.
          </div>
        </TreeSection>
        <TreeSection title="Applications" count={0}>
          <div className="px-2 py-2 text-text-muted text-xs italic">
            No applications yet.
          </div>
        </TreeSection>
        <TreeSection title="Configuration" count={0}>
          <div className="px-2 py-2 text-text-muted text-xs">
            <div>Duration: 10.0s</div>
            <div>Seed: 1</div>
          </div>
        </TreeSection>
      </div>
    </div>
  );
}
