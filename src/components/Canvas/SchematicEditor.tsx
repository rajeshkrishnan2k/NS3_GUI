import { useCallback, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useReactFlow,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type Connection,
  applyNodeChanges,
  applyEdgeChanges,
  type ColorMode,
} from "@xyflow/react";
import { nodeTypes } from "./CustomNodes";
import { edgeTypes } from "./CustomEdges/ChannelEdge";
import { useProjectStore } from "../../store/useProjectStore";
import { useUIStore } from "../../store/useUIStore";
import { createDefaultNode } from "../../constants/nodeDefaults";
import { detectChannelType, getDefaultChannelParams } from "../../utils/channelDetect";
import type { NodeType, SimNode, SimLink } from "../../models/types";
import type { SimNodeData } from "./CustomNodes/BaseSimNode";

const colorMode: ColorMode = "dark";

// Convert SimNode -> React Flow Node
function toFlowNode(simNode: SimNode): Node {
  return {
    id: simNode.id,
    type: simNode.type,
    position: { x: simNode.position.x, y: simNode.position.y },
    data: {
      label: simNode.label,
      nodeType: simNode.type,
      simPosition: simNode.position,
    } satisfies SimNodeData,
  };
}

// Convert SimLink -> React Flow Edge
function toFlowEdge(simLink: SimLink): Edge {
  return {
    id: simLink.id,
    source: simLink.source,
    target: simLink.target,
    type: "channel",
    data: {
      channelType: simLink.channelType,
      label: formatEdgeLabel(simLink),
    },
  };
}

function formatEdgeLabel(link: SimLink): string {
  switch (link.channelType) {
    case "wifi":
      return `WiFi ${(link.channelParams.standard as string) || "802.11ax"}`;
    case "p2p": {
      const rate = (link.channelParams.dataRate as string) || "5Mbps";
      return `P2P ${rate}`;
    }
    case "csma": {
      const rate = (link.channelParams.dataRate as string) || "100Mbps";
      return `CSMA ${rate}`;
    }
    case "lte":
      return "LTE";
    case "nr":
      return "5G NR";
    default:
      return link.channelType;
  }
}

export function SchematicEditor() {
  const project = useProjectStore((s) => s.project);
  const updateNode = useProjectStore((s) => s.updateNode);
  const addNode = useProjectStore((s) => s.addNode);
  const addLink = useProjectStore((s) => s.addLink);
  const removeNode = useProjectStore((s) => s.removeNode);
  const removeLink = useProjectStore((s) => s.removeLink);
  const selectElement = useUIStore((s) => s.selectElement);
  const setCursorPosition = useUIStore((s) => s.setCursorPosition);
  const { screenToFlowPosition } = useReactFlow();

  const nodes = useMemo(() => project.nodes.map(toFlowNode), [project.nodes]);
  const edges = useMemo(() => project.links.map(toFlowEdge), [project.links]);

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => {
      // Apply position changes back to the store
      for (const change of changes) {
        if (change.type === "position" && change.position && change.dragging) {
          const simNode = project.nodes.find((n) => n.id === change.id);
          if (simNode) {
            updateNode(change.id, {
              position: {
                x: Math.round(change.position.x),
                y: Math.round(change.position.y),
                z: simNode.position.z,
              },
            });
          }
        }
        if (change.type === "remove") {
          removeNode(change.id);
        }
      }

      // Still need to apply changes for React Flow's internal state to stay in sync
      // This is handled by the derived nodes from the store
      void applyNodeChanges(changes, nodes);
    },
    [project.nodes, updateNode, removeNode, nodes]
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => {
      for (const change of changes) {
        if (change.type === "remove") {
          removeLink(change.id);
        }
      }
      void applyEdgeChanges(changes, edges);
    },
    [removeLink, edges]
  );

  const onConnect: OnConnect = useCallback(
    (connection: Connection) => {
      const sourceNode = project.nodes.find((n) => n.id === connection.source);
      const targetNode = project.nodes.find((n) => n.id === connection.target);
      if (!sourceNode || !targetNode) return;

      const channelType = detectChannelType(sourceNode.type, targetNode.type);
      if (!channelType) return; // incompatible

      addLink({
        source: connection.source,
        target: connection.target,
        channelType,
        channelParams: getDefaultChannelParams(channelType),
      });
    },
    [project.nodes, addLink]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      selectElement(node.id, "node");
    },
    [selectElement]
  );

  const onEdgeClick = useCallback(
    (_: React.MouseEvent, edge: Edge) => {
      selectElement(edge.id, "link");
    },
    [selectElement]
  );

  const onPaneClick = useCallback(() => {
    selectElement(null);
  }, [selectElement]);

  const onMouseMove = useCallback(
    (event: React.MouseEvent) => {
      // Get the canvas position from the mouse event
      const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect();
      const x = Math.round(event.clientX - bounds.left);
      const y = Math.round(event.clientY - bounds.top);
      setCursorPosition({ x, y });
    },
    [setCursorPosition]
  );

  // Drag and drop from palette
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const nodeType = event.dataTransfer.getData("application/ns3-node-type") as NodeType;
      console.log("[Canvas] onDrop fired; nodeType =", nodeType || "(empty)", "types=", Array.from(event.dataTransfer.types));
      if (!nodeType) return;

      const { x, y } = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      const nodeData = createDefaultNode(nodeType, {
        x: Math.round(x),
        y: Math.round(y),
      });
      const newId = addNode(nodeData);
      selectElement(newId, "node");
      console.log("[Canvas] added node id =", newId, "at", { x, y });
    },
    [addNode, selectElement, screenToFlowPosition]
  );

  return (
    <div
      className="h-full w-full"
      onMouseMove={onMouseMove}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <ReactFlow
        colorMode={colorMode}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        fitView
        snapToGrid
        snapGrid={[10, 10]}
        deleteKeyCode="Delete"
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{ type: "channel" }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#444"
        />
        <Controls />
        <MiniMap
          nodeStrokeWidth={3}
          pannable
          zoomable
          style={{ backgroundColor: "#252526" }}
        />
      </ReactFlow>
    </div>
  );
}
