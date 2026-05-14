import type { NodeType, MobilityModel, SimNode } from "../models/types";

interface NodeDefaults {
  label: string;
  mobility: MobilityModel;
  mobilityParams: Record<string, unknown>;
  z: number;
  properties: Record<string, unknown>;
}

const NODE_DEFAULTS: Record<NodeType, NodeDefaults> = {
  "wifi-ap": {
    label: "AP",
    mobility: "constant-position",
    mobilityParams: {},
    z: 3.0,
    properties: {
      ssid: "ns3-network",
      standard: "802.11ax",
      band: "5GHz",
      channel: 36,
      txPower: 20.0,
    },
  },
  "wifi-sta": {
    label: "STA",
    mobility: "constant-position",
    mobilityParams: {},
    z: 1.5,
    properties: {
      ssid: "ns3-network",
      standard: "802.11ax",
      activeProbing: false,
    },
  },
  "lte-enb": {
    label: "eNB",
    mobility: "constant-position",
    mobilityParams: {},
    z: 30.0,
    properties: {
      bandwidth: 50,
      earfcn: 100,
    },
  },
  "lte-ue": {
    label: "UE",
    mobility: "constant-position",
    mobilityParams: {},
    z: 1.5,
    properties: {},
  },
  "nr-gnb": {
    label: "gNB",
    mobility: "constant-position",
    mobilityParams: {},
    z: 25.0,
    properties: {
      numerology: 1,
      bandwidth: 100,
      centerFrequency: 28e9,
    },
  },
  "nr-ue": {
    label: "UE",
    mobility: "constant-position",
    mobilityParams: {},
    z: 1.5,
    properties: {},
  },
  "csma-node": {
    label: "CSMA",
    mobility: "constant-position",
    mobilityParams: {},
    z: 0,
    properties: {
      dataRate: "100Mbps",
      delay: "6560ns",
    },
  },
  "p2p-node": {
    label: "P2P",
    mobility: "constant-position",
    mobilityParams: {},
    z: 0,
    properties: {
      dataRate: "5Mbps",
      delay: "2ms",
    },
  },
  router: {
    label: "Router",
    mobility: "constant-position",
    mobilityParams: {},
    z: 0,
    properties: {},
  },
};

let nodeCounters: Record<string, number> = {};

export function resetNodeCounters() {
  nodeCounters = {};
}

export function createDefaultNode(
  type: NodeType,
  position: { x: number; y: number }
): Omit<SimNode, "id"> {
  const defaults = NODE_DEFAULTS[type];
  const count = (nodeCounters[type] || 0) + 1;
  nodeCounters[type] = count;

  return {
    type,
    label: `${defaults.label}-${count}`,
    position: { x: position.x, y: position.y, z: defaults.z },
    mobility: defaults.mobility,
    mobilityParams: { ...defaults.mobilityParams },
    properties: { ...defaults.properties },
  };
}

export { NODE_DEFAULTS };
