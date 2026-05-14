import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { NodeType } from "../../../models/types";

export interface SimNodeData {
  label: string;
  nodeType: NodeType;
  simPosition: { x: number; y: number; z: number };
  [key: string]: unknown;
}

const NODE_COLORS: Record<string, string> = {
  "wifi-sta": "#3B82F6",
  "wifi-ap": "#3B82F6",
  "lte-ue": "#10B981",
  "lte-enb": "#10B981",
  "nr-ue": "#8B5CF6",
  "nr-gnb": "#8B5CF6",
  "csma-node": "#6B7280",
  "p2p-node": "#6B7280",
  router: "#F59E0B",
};

const NODE_LABELS: Record<string, string> = {
  "wifi-sta": "STA",
  "wifi-ap": "AP",
  "lte-ue": "UE",
  "lte-enb": "eNB",
  "nr-ue": "UE",
  "nr-gnb": "gNB",
  "csma-node": "CSMA",
  "p2p-node": "P2P",
  router: "RTR",
};

interface BaseSimNodeProps {
  nodeProps: NodeProps;
  icon: React.ReactNode;
}

function BaseSimNodeInner({ nodeProps, icon }: BaseSimNodeProps) {
  const { data, selected } = nodeProps;
  const nodeData = data as SimNodeData;
  const color = NODE_COLORS[nodeData.nodeType] || "#6B7280";
  const typeLabel = NODE_LABELS[nodeData.nodeType] || "?";

  return (
    <div
      className="relative group"
      style={{ minWidth: 80 }}
    >
      {/* Connection handles */}
      <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-text-muted !border-border" />
      <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-text-muted !border-border" />
      <Handle type="target" position={Position.Left} id="left" className="!w-2 !h-2 !bg-text-muted !border-border" />
      <Handle type="source" position={Position.Right} id="right" className="!w-2 !h-2 !bg-text-muted !border-border" />

      {/* Node body */}
      <div
        className="flex flex-col items-center px-3 py-2 rounded-none transition-all"
        style={{
          background: "#2D2D2D",
          border: `2px solid ${selected ? color : "#3E3E3E"}`,
          boxShadow: selected ? `0 0 8px ${color}40` : "none",
        }}
      >
        {/* Type badge */}
        <div
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 py-0 text-[9px] font-bold tracking-wider"
          style={{
            background: color,
            color: "#fff",
          }}
        >
          {typeLabel}
        </div>

        {/* Icon */}
        <div className="mt-1" style={{ color }}>
          {icon}
        </div>

        {/* Label */}
        <div className="text-[11px] text-text-bright font-medium mt-1 text-center whitespace-nowrap">
          {nodeData.label}
        </div>

        {/* Coordinate label */}
        <div className="text-[9px] text-text-muted mt-0.5">
          ({nodeData.simPosition.x.toFixed(0)}, {nodeData.simPosition.y.toFixed(0)}) m
        </div>
      </div>
    </div>
  );
}

export const BaseSimNode = memo(BaseSimNodeInner);
