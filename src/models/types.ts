// =============================================
// NODE TYPES
// =============================================
export type NodeType =
  | "wifi-sta"
  | "wifi-ap"
  | "lte-ue"
  | "lte-enb"
  | "nr-ue"
  | "nr-gnb"
  | "csma-node"
  | "p2p-node"
  | "router";

export type MobilityModel =
  | "constant-position"
  | "random-walk-2d"
  | "random-waypoint"
  | "constant-velocity"
  | "gauss-markov";

export type WifiStandard =
  | "802.11a"
  | "802.11b"
  | "802.11g"
  | "802.11n"
  | "802.11ac"
  | "802.11ax";

export type WifiBand = "2.4GHz" | "5GHz" | "6GHz";

export type ChannelType = "wifi" | "lte" | "nr" | "csma" | "p2p";

export type ApplicationType =
  | "udp-echo-server"
  | "udp-echo-client"
  | "on-off"
  | "bulk-send"
  | "packet-sink"
  | "udp-server"
  | "udp-client";

export type PropagationLossModel =
  | "log-distance"
  | "three-log-distance"
  | "friis"
  | "two-ray-ground"
  | "nakagami"
  | "cost231";

// =============================================
// SIMULATION NODE
// =============================================
export interface SimNode {
  id: string;
  type: NodeType;
  label: string;
  position: { x: number; y: number; z: number };
  mobility: MobilityModel;
  mobilityParams: Record<string, unknown>;
  ipAddress?: string;
  properties: Record<string, unknown>;
}

// =============================================
// LINK / CHANNEL
// =============================================
export interface SimLink {
  id: string;
  source: string;
  target: string;
  channelType: ChannelType;
  channelParams: Record<string, unknown>;
}

// =============================================
// APPLICATION
// =============================================
export interface SimApplication {
  id: string;
  type: ApplicationType;
  nodeId: string;
  targetNodeId?: string;
  startTime: number;
  stopTime: number;
  params: Record<string, unknown>;
}

// =============================================
// SIMULATION CONFIG
// =============================================
export interface SimulationConfig {
  duration: number;
  seed: number;
  runNumber: number;
  enablePcap: boolean;
  enableAsciiTrace: boolean;
  enableFlowMonitor: boolean;
  enableNetAnim: boolean;
  coordinateScale: number;
  ns3InstallPath: string;
  outputDirectory: string;
}

// =============================================
// PROJECT
// =============================================
export interface SimProject {
  version: string;
  name: string;
  description: string;
  createdAt: string;
  modifiedAt: string;
  nodes: SimNode[];
  links: SimLink[];
  applications: SimApplication[];
  config: SimulationConfig;
}

// =============================================
// VALIDATION
// =============================================
export type ValidationSeverity = "error" | "warning" | "info";

export interface ValidationIssue {
  severity: ValidationSeverity;
  message: string;
  elementId?: string;
  elementType?: "node" | "link" | "application";
}
