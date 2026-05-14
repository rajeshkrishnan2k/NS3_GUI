import { memo } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from "@xyflow/react";
import type { ChannelType } from "../../../models/types";

const EDGE_STYLES: Record<ChannelType, { color: string; strokeDasharray?: string; label: string }> = {
  wifi: { color: "#3B82F6", strokeDasharray: "6 3", label: "WiFi" },
  lte: { color: "#10B981", label: "LTE" },
  nr: { color: "#8B5CF6", label: "NR" },
  p2p: { color: "#6B7280", label: "P2P" },
  csma: { color: "#6B7280", label: "CSMA" },
};

function ChannelEdgeInner(props: EdgeProps) {
  const { sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, selected } = props;
  const channelType = (data?.channelType as ChannelType) || "p2p";
  const style = EDGE_STYLES[channelType] || EDGE_STYLES.p2p;
  const edgeLabel = (data?.label as string) || style.label;

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  return (
    <>
      <BaseEdge
        path={edgePath}
        style={{
          stroke: selected ? "#fff" : style.color,
          strokeWidth: selected ? 2.5 : 1.5,
          strokeDasharray: style.strokeDasharray,
        }}
      />
      <EdgeLabelRenderer>
        <div
          className="absolute pointer-events-all px-1.5 py-0.5 text-[9px] font-medium"
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            background: "#2D2D2D",
            border: `1px solid ${style.color}40`,
            color: style.color,
          }}
        >
          {edgeLabel}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

export const ChannelEdge = memo(ChannelEdgeInner);

export const edgeTypes = {
  channel: ChannelEdge,
};
