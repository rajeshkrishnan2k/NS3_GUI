import type { CodegenContext } from "../context";
import { cppString, safeId } from "../context";

// Emits P2P and CSMA NetDevice installation + IP assignment for each applicable
// group in the plan. Assumes `allNodes`, `address` (Ipv4AddressHelper) exist.
export function renderWired(ctx: CodegenContext): string {
  const { plan, nodeIndex } = ctx;
  const parts: string[] = [];

  const p2pGroups = plan.groups.filter((g) => g.kind === "p2p");
  const csmaGroups = plan.groups.filter((g) => g.kind === "csma");

  if (p2pGroups.length > 0) {
    parts.push("// ---- Point-to-point links ----");
    for (const g of p2pGroups) {
      if (g.kind !== "p2p") continue;
      const v = safeId(g.id);
      const a = nodeIndex.get(g.nodeAId);
      const b = nodeIndex.get(g.nodeBId);
      if (a === undefined || b === undefined) continue;
      parts.push(
        [
          `{`,
          `    PointToPointHelper ${v}Helper;`,
          `    ${v}Helper.SetDeviceAttribute("DataRate", StringValue(${cppString(
            g.dataRate
          )}));`,
          `    ${v}Helper.SetChannelAttribute("Delay", StringValue(${cppString(
            g.delay
          )}));`,
          `    NodeContainer ${v}Nodes;`,
          `    ${v}Nodes.Add(allNodes.Get(${a}));`,
          `    ${v}Nodes.Add(allNodes.Get(${b}));`,
          `    NetDeviceContainer ${v}Devices = ${v}Helper.Install(${v}Nodes);`,
          `    address.SetBase(${cppString(g.subnet)}, ${cppString(g.mask)});`,
          `    Ipv4InterfaceContainer ${v}Interfaces = address.Assign(${v}Devices);`,
          `}`,
        ].join("\n")
      );
    }
  }

  if (csmaGroups.length > 0) {
    if (parts.length > 0) parts.push("");
    parts.push("// ---- CSMA LANs ----");
    for (const g of csmaGroups) {
      if (g.kind !== "csma") continue;
      const v = safeId(g.id);
      const indices = g.nodeIds
        .map((id) => nodeIndex.get(id))
        .filter((i): i is number => i !== undefined);
      if (indices.length === 0) continue;
      const adds = indices
        .map((i) => `    ${v}Nodes.Add(allNodes.Get(${i}));`)
        .join("\n");
      parts.push(
        [
          `{`,
          `    CsmaHelper ${v}Helper;`,
          `    ${v}Helper.SetChannelAttribute("DataRate", StringValue(${cppString(
            g.dataRate
          )}));`,
          `    ${v}Helper.SetChannelAttribute("Delay", StringValue(${cppString(
            g.delay
          )}));`,
          `    NodeContainer ${v}Nodes;`,
          adds,
          `    NetDeviceContainer ${v}Devices = ${v}Helper.Install(${v}Nodes);`,
          `    address.SetBase(${cppString(g.subnet)}, ${cppString(g.mask)});`,
          `    Ipv4InterfaceContainer ${v}Interfaces = address.Assign(${v}Devices);`,
          `}`,
        ].join("\n")
      );
    }
  }

  return parts.join("\n");
}
