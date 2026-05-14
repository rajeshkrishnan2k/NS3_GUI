import { useEffect, useMemo, useState } from "react";
import { Code, Terminal, BarChart3, AlertTriangle } from "lucide-react";
import Editor from "@monaco-editor/react";
import { useProjectStore } from "../../store/useProjectStore";
import { generateScript } from "../../codegen/ns3Generator";

type TabId = "script" | "console" | "results" | "validation";

interface Tab {
  id: TabId;
  label: string;
  icon: React.ElementType;
}

const tabs: Tab[] = [
  { id: "script", label: "Script", icon: Code },
  { id: "console", label: "Console", icon: Terminal },
  { id: "results", label: "Results", icon: BarChart3 },
  { id: "validation", label: "Validation", icon: AlertTriangle },
];

function ScriptView() {
  const project = useProjectStore((s) => s.project);

  // Debounce regeneration so rapid edits (dragging nodes) don't thrash.
  const [debounced, setDebounced] = useState(project);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(project), 150);
    return () => clearTimeout(t);
  }, [project]);

  const code = useMemo(() => {
    try {
      return generateScript(debounced);
    } catch (e) {
      return `// Codegen error: ${e instanceof Error ? e.message : String(e)}`;
    }
  }, [debounced]);

  const empty = project.nodes.length === 0;
  if (empty) {
    return (
      <div className="flex-1 flex items-center justify-center text-text-muted text-xs">
        <div className="text-center">
          <Code size={32} className="mx-auto mb-2 opacity-50" />
          <p>Generated C++ script will appear here.</p>
          <p className="mt-1">Add nodes to the canvas to begin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <Editor
        height="100%"
        language="cpp"
        value={code}
        theme="vs-dark"
        options={{
          readOnly: true,
          minimap: { enabled: false },
          fontSize: 12,
          scrollBeyondLastLine: false,
          wordWrap: "off",
          lineNumbers: "on",
          automaticLayout: true,
        }}
      />
    </div>
  );
}

function TabContent({ tabId }: { tabId: TabId }) {
  switch (tabId) {
    case "script":
      return <ScriptView />;
    case "console":
      return (
        <div className="flex-1 flex items-center justify-center text-text-muted text-xs">
          <div className="text-center">
            <Terminal size={32} className="mx-auto mb-2 opacity-50" />
            <p>Simulation output will appear here.</p>
            <p className="mt-1 text-text-muted">(Phase 2)</p>
          </div>
        </div>
      );
    case "results":
      return (
        <div className="flex-1 flex items-center justify-center text-text-muted text-xs">
          <div className="text-center">
            <BarChart3 size={32} className="mx-auto mb-2 opacity-50" />
            <p>Run a simulation to see results here.</p>
            <p className="mt-1 text-text-muted">(Phase 3)</p>
          </div>
        </div>
      );
    case "validation":
      return (
        <div className="flex-1 flex items-center justify-center text-text-muted text-xs">
          <div className="text-center">
            <AlertTriangle size={32} className="mx-auto mb-2 opacity-50" />
            <p>No validation issues.</p>
          </div>
        </div>
      );
  }
}

export function BottomPanel() {
  const [activeTab, setActiveTab] = useState<TabId>("script");

  return (
    <div className="flex flex-col h-full">
      {/* Tab bar */}
      <div className="flex items-center h-8 border-b border-border shrink-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`flex items-center gap-1.5 px-3 h-full text-xs transition-colors border-b-2
              ${
                activeTab === tab.id
                  ? "text-text-bright border-accent bg-bg-primary"
                  : "text-text-muted border-transparent hover:text-text-secondary"
              }`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon size={13} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-auto">
        <TabContent tabId={activeTab} />
      </div>
    </div>
  );
}
