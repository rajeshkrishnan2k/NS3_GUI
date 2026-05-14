import { useState } from "react";
import {
  Wifi,
  Radio,
  Signal,
  Router,
  Cable,
  ChevronDown,
  ChevronRight,
  Search,
} from "lucide-react";
import type { NodeType } from "../../models/types";

interface PaletteItem {
  type: NodeType;
  label: string;
  icon: React.ElementType;
  color: string;
}

interface PaletteGroup {
  name: string;
  items: PaletteItem[];
}

const paletteGroups: PaletteGroup[] = [
  {
    name: "WiFi",
    items: [
      { type: "wifi-sta", label: "WiFi STA", icon: Wifi, color: "var(--color-node-wifi)" },
      { type: "wifi-ap", label: "WiFi AP", icon: Wifi, color: "var(--color-node-wifi)" },
    ],
  },
  {
    name: "LTE",
    items: [
      { type: "lte-ue", label: "LTE UE", icon: Signal, color: "var(--color-node-lte)" },
      { type: "lte-enb", label: "LTE eNB", icon: Radio, color: "var(--color-node-lte)" },
    ],
  },
  {
    name: "5G NR",
    items: [
      { type: "nr-ue", label: "NR UE", icon: Signal, color: "var(--color-node-nr)" },
      { type: "nr-gnb", label: "NR gNB", icon: Radio, color: "var(--color-node-nr)" },
    ],
  },
  {
    name: "Wired",
    items: [
      { type: "csma-node", label: "CSMA", icon: Cable, color: "var(--color-node-wired)" },
      { type: "p2p-node", label: "P2P", icon: Cable, color: "var(--color-node-wired)" },
      { type: "router", label: "Router", icon: Router, color: "var(--color-node-router)" },
    ],
  },
];

function PaletteGroupSection({ group }: { group: PaletteGroup }) {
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
        <span className="font-medium">{group.name}</span>
      </button>
      {expanded && (
        <div className="grid grid-cols-2 gap-1 px-2 pb-1">
          {group.items.map((item) => (
            <DraggableNode key={item.type} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

function DraggableNode({ item }: { item: PaletteItem }) {
  const onDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData("application/ns3-node-type", item.type);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <div
      className="flex flex-col items-center justify-center gap-1 p-2
                 bg-bg-primary border border-border-subtle rounded-none
                 cursor-grab hover:border-accent hover:bg-bg-hover
                 active:cursor-grabbing transition-colors select-none"
      draggable
      onDragStart={onDragStart}
      title={`Drag to add ${item.label}`}
    >
      <item.icon size={18} style={{ color: item.color }} />
      <span className="text-[10px] text-text-secondary">{item.label}</span>
    </div>
  );
}

export function NodePalette() {
  const [search, setSearch] = useState("");

  const filteredGroups = paletteGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.label.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-1.5 px-3 h-8 border-b border-border shrink-0">
        <span className="text-xs font-medium text-text-bright uppercase tracking-wider">
          Node Palette
        </span>
      </div>

      {/* Search */}
      <div className="px-2 pt-2 pb-1 shrink-0">
        <div className="flex items-center gap-1.5 px-2 h-6 bg-bg-primary border border-border">
          <Search size={12} className="text-text-muted" />
          <input
            type="text"
            placeholder="Filter nodes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-xs
                       text-text-primary placeholder:text-text-muted"
          />
        </div>
      </div>

      {/* Groups */}
      <div className="flex-1 overflow-y-auto py-1">
        {filteredGroups.map((group) => (
          <PaletteGroupSection key={group.name} group={group} />
        ))}
      </div>
    </div>
  );
}
