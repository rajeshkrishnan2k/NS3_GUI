import type {
  SimProject,
  SimLink,
  SimNode,
  WifiStandard,
  WifiBand,
} from "../models/types";

export type NetworkGroup =
  | {
      kind: "p2p";
      id: string;
      link: SimLink;
      nodeAId: string;
      nodeBId: string;
      subnet: string;
      mask: string;
      dataRate: string;
      delay: string;
    }
  | {
      kind: "csma";
      id: string;
      nodeIds: string[];
      links: SimLink[];
      subnet: string;
      mask: string;
      dataRate: string;
      delay: string;
    }
  | {
      kind: "wifi";
      id: string;
      apId: string;
      staIds: string[];
      subnet: string;
      mask: string;
      ssid: string;
      standard: WifiStandard;
      band: WifiBand;
      channel: number;
    };

export interface NetworkPlan {
  groups: NetworkGroup[];
  nodeMembership: Record<string, string[]>;
}

function asString(v: unknown, fallback: string): string {
  return typeof v === "string" && v.length > 0 ? v : fallback;
}

function asNumber(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

// Simple union-find for CSMA connected components.
class UnionFind {
  private parent = new Map<string, string>();

  find(x: string): string {
    if (!this.parent.has(x)) {
      this.parent.set(x, x);
      return x;
    }
    let root = x;
    while (this.parent.get(root)! !== root) {
      root = this.parent.get(root)!;
    }
    let cur = x;
    while (this.parent.get(cur)! !== root) {
      const next = this.parent.get(cur)!;
      this.parent.set(cur, root);
      cur = next;
    }
    return root;
  }

  union(a: string, b: string): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
}

export function planNetworks(project: SimProject): NetworkPlan {
  const groups: NetworkGroup[] = [];
  const nodeMembership: Record<string, string[]> = {};
  const nodeById = new Map(project.nodes.map((n) => [n.id, n]));

  // Subnet counter: 10.1.{octet}.0 starting at 1.
  let subnetOctet = 1;
  const nextSubnet = (): { subnet: string; mask: string } => {
    const octet = subnetOctet++;
    return { subnet: `10.1.${octet}.0`, mask: "255.255.255.0" };
  };

  const addMembership = (nodeId: string, groupId: string) => {
    if (!nodeMembership[nodeId]) nodeMembership[nodeId] = [];
    nodeMembership[nodeId].push(groupId);
  };

  // ---- P2P: one group per link ----
  const p2pLinks = project.links.filter((l) => l.channelType === "p2p");
  p2pLinks.forEach((link, i) => {
    const { subnet, mask } = nextSubnet();
    const id = `p2p-${i}`;
    const src = nodeById.get(link.source);
    // Prefer per-link params, fall back to endpoint node properties, then defaults.
    const dataRate = asString(
      link.channelParams.dataRate,
      asString(src?.properties.dataRate, "5Mbps")
    );
    const delay = asString(
      link.channelParams.delay,
      asString(src?.properties.delay, "2ms")
    );
    groups.push({
      kind: "p2p",
      id,
      link,
      nodeAId: link.source,
      nodeBId: link.target,
      subnet,
      mask,
      dataRate,
      delay,
    });
    addMembership(link.source, id);
    addMembership(link.target, id);
  });

  // ---- CSMA: connected components of csma links ----
  const csmaLinks = project.links.filter((l) => l.channelType === "csma");
  if (csmaLinks.length > 0) {
    const uf = new UnionFind();
    for (const l of csmaLinks) uf.union(l.source, l.target);
    const componentOf = new Map<string, string>();
    const members = new Map<string, Set<string>>();
    const linksOf = new Map<string, SimLink[]>();
    for (const l of csmaLinks) {
      const root = uf.find(l.source);
      componentOf.set(l.source, root);
      componentOf.set(l.target, root);
      if (!members.has(root)) members.set(root, new Set());
      members.get(root)!.add(l.source);
      members.get(root)!.add(l.target);
      if (!linksOf.has(root)) linksOf.set(root, []);
      linksOf.get(root)!.push(l);
    }
    let csmaIdx = 0;
    for (const [root, nodeSet] of members) {
      const { subnet, mask } = nextSubnet();
      const id = `csma-${csmaIdx++}`;
      const nodeIds = Array.from(nodeSet);
      // Pull rate/delay from first link's params, else from first node's props.
      const firstLink = linksOf.get(root)![0];
      const firstNode = nodeById.get(nodeIds[0]);
      const dataRate = asString(
        firstLink.channelParams.dataRate,
        asString(firstNode?.properties.dataRate, "100Mbps")
      );
      const delay = asString(
        firstLink.channelParams.delay,
        asString(firstNode?.properties.delay, "6560ns")
      );
      groups.push({
        kind: "csma",
        id,
        nodeIds,
        links: linksOf.get(root)!,
        subnet,
        mask,
        dataRate,
        delay,
      });
      for (const nid of nodeIds) addMembership(nid, id);
    }
  }

  // ---- WiFi: one group per AP, gathering STAs linked to it via wifi links ----
  const wifiLinks = project.links.filter((l) => l.channelType === "wifi");
  const aps = project.nodes.filter((n) => n.type === "wifi-ap");
  aps.forEach((ap, i) => {
    const staIds: string[] = [];
    for (const l of wifiLinks) {
      if (l.source === ap.id && l.target !== ap.id) staIds.push(l.target);
      else if (l.target === ap.id && l.source !== ap.id) staIds.push(l.source);
    }
    // Only add a group if there's at least one STA — avoids empty BSS.
    if (staIds.length === 0) return;
    const { subnet, mask } = nextSubnet();
    const id = `wifi-${i}`;
    const ssid = asString(ap.properties.ssid, "ns3-network");
    const standard = asString(ap.properties.standard, "802.11ax") as WifiStandard;
    const band = asString(ap.properties.band, "5GHz") as WifiBand;
    const channel = asNumber(ap.properties.channel, 36);
    groups.push({
      kind: "wifi",
      id,
      apId: ap.id,
      staIds: Array.from(new Set(staIds)),
      subnet,
      mask,
      ssid,
      standard,
      band,
      channel,
    });
    addMembership(ap.id, id);
    for (const sid of staIds) addMembership(sid, id);
  });

  return { groups, nodeMembership };
}

// Utility: build a nodeId -> container index map over all project nodes in a
// stable order. The generator emits a single `NodeContainer allNodes` and
// addresses nodes by numeric index. Keeps codegen deterministic.
export function buildNodeIndex(
  nodes: SimNode[]
): { index: Map<string, number>; order: SimNode[] } {
  const order = [...nodes];
  const index = new Map<string, number>();
  order.forEach((n, i) => index.set(n.id, i));
  return { index, order };
}
