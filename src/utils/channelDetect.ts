import type { NodeType, ChannelType } from "../models/types";

// Defines which channel type connects two node types.
// Returns null if the connection is not allowed.
export function detectChannelType(
  sourceType: NodeType,
  targetType: NodeType
): ChannelType | null {
  const pair = new Set([sourceType, targetType]);

  // WiFi: STA <-> AP
  if (pair.has("wifi-sta") && pair.has("wifi-ap")) return "wifi";
  // WiFi: AP <-> AP (mesh/WDS — allowed)
  if (sourceType === "wifi-ap" && targetType === "wifi-ap") return "wifi";

  // LTE: UE <-> eNB
  if (pair.has("lte-ue") && pair.has("lte-enb")) return "lte";

  // NR: UE <-> gNB
  if (pair.has("nr-ue") && pair.has("nr-gnb")) return "nr";

  // P2P: any wired-capable node pair
  const p2pTypes: NodeType[] = ["p2p-node", "router", "wifi-ap", "lte-enb", "nr-gnb", "csma-node"];
  if (p2pTypes.includes(sourceType) && p2pTypes.includes(targetType)) {
    // But not if both are the same wireless type connecting wirelessly
    if (pair.has("wifi-ap") && pair.size === 1) return "wifi"; // AP-AP already handled
    return "p2p";
  }

  // CSMA: csma-node <-> csma-node (or csma-node <-> router)
  if (pair.has("csma-node") && (pair.has("router") || pair.size === 1)) {
    return "csma";
  }

  return null;
}

export function getDefaultChannelParams(channelType: ChannelType): Record<string, unknown> {
  switch (channelType) {
    case "wifi":
      return {
        standard: "802.11ax",
        band: "5GHz",
        propagationLoss: "log-distance",
      };
    case "p2p":
      return {
        dataRate: "5Mbps",
        delay: "2ms",
      };
    case "csma":
      return {
        dataRate: "100Mbps",
        delay: "6560ns",
      };
    case "lte":
      return {
        bandwidth: 50,
        earfcn: 100,
      };
    case "nr":
      return {
        numerology: 1,
        bandwidth: 100,
        centerFrequency: 28e9,
      };
  }
}
