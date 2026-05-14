import type { CodegenContext } from "../context";
import { cppString, safeId } from "../context";
import type { WifiStandard } from "../../models/types";

function standardEnum(s: WifiStandard): string {
  switch (s) {
    case "802.11a":
      return "WIFI_STANDARD_80211a";
    case "802.11b":
      return "WIFI_STANDARD_80211b";
    case "802.11g":
      return "WIFI_STANDARD_80211g";
    case "802.11n":
      return "WIFI_STANDARD_80211n";
    case "802.11ac":
      return "WIFI_STANDARD_80211ac";
    case "802.11ax":
    default:
      return "WIFI_STANDARD_80211ax";
  }
}

// Emits YANS phy/channel, SSID, and AP/STA device install per WiFi group.
export function renderWifi(ctx: CodegenContext): string {
  const { plan, nodeIndex } = ctx;
  const wifiGroups = plan.groups.filter((g) => g.kind === "wifi");
  if (wifiGroups.length === 0) return "";

  const parts: string[] = ["// ---- WiFi BSSs ----"];
  for (const g of wifiGroups) {
    if (g.kind !== "wifi") continue;
    const v = safeId(g.id);
    const apIdx = nodeIndex.get(g.apId);
    if (apIdx === undefined) continue;
    const staIndices = g.staIds
      .map((id) => nodeIndex.get(id))
      .filter((i): i is number => i !== undefined);
    const staAdds = staIndices
      .map((i) => `    ${v}StaNodes.Add(allNodes.Get(${i}));`)
      .join("\n");

    parts.push(
      [
        `{`,
        `    NodeContainer ${v}ApNode;`,
        `    ${v}ApNode.Add(allNodes.Get(${apIdx}));`,
        `    NodeContainer ${v}StaNodes;`,
        staAdds || `    // (no STAs linked)`,
        ``,
        `    YansWifiChannelHelper ${v}Channel = YansWifiChannelHelper::Default();`,
        `    YansWifiPhyHelper ${v}Phy;`,
        `    ${v}Phy.SetChannel(${v}Channel.Create());`,
        ``,
        `    WifiHelper ${v}Wifi;`,
        `    ${v}Wifi.SetStandard(${standardEnum(g.standard)});`,
        ``,
        `    WifiMacHelper ${v}Mac;`,
        `    Ssid ${v}Ssid = Ssid(${cppString(g.ssid)});`,
        ``,
        `    ${v}Mac.SetType("ns3::StaWifiMac", "Ssid", SsidValue(${v}Ssid), "ActiveProbing", BooleanValue(false));`,
        `    NetDeviceContainer ${v}StaDevices = ${v}Wifi.Install(${v}Phy, ${v}Mac, ${v}StaNodes);`,
        ``,
        `    ${v}Mac.SetType("ns3::ApWifiMac", "Ssid", SsidValue(${v}Ssid));`,
        `    NetDeviceContainer ${v}ApDevices = ${v}Wifi.Install(${v}Phy, ${v}Mac, ${v}ApNode);`,
        ``,
        `    address.SetBase(${cppString(g.subnet)}, ${cppString(g.mask)});`,
        `    Ipv4InterfaceContainer ${v}StaInterfaces = address.Assign(${v}StaDevices);`,
        `    Ipv4InterfaceContainer ${v}ApInterfaces = address.Assign(${v}ApDevices);`,
        `}`,
      ].join("\n")
    );
  }

  return parts.join("\n\n");
}
