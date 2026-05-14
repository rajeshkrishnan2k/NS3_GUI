import type { CodegenContext } from "../context";
import { cppString } from "../context";
import type { SimApplication } from "../../models/types";

function num(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

function str(v: unknown, fallback: string): string {
  return typeof v === "string" && v.length > 0 ? v : fallback;
}

function timeSec(v: number): string {
  return `Seconds(${v})`;
}

export function renderApplications(ctx: CodegenContext): string {
  const { project, nodeIndex } = ctx;
  if (project.applications.length === 0) return "";

  const parts: string[] = [
    "// ---- Applications ----",
    "// Helper: first non-loopback IPv4 address of a node in allNodes.",
    "auto nodeIp = [&](uint32_t idx) -> Ipv4Address {",
    "    Ptr<Ipv4> ipv4 = allNodes.Get(idx)->GetObject<Ipv4>();",
    '    NS_ASSERT_MSG(ipv4, "Node has no Ipv4; install InternetStack first.");',
    "    return ipv4->GetAddress(1, 0).GetLocal();",
    "};",
  ];

  project.applications.forEach((app, idx) => {
    const snippet = renderApp(app, idx, nodeIndex);
    if (snippet) parts.push("", snippet);
  });

  return parts.join("\n");
}

function renderApp(
  app: SimApplication,
  idx: number,
  nodeIndex: Map<string, number>
): string | null {
  const srcIdx = nodeIndex.get(app.nodeId);
  if (srcIdx === undefined) return null;
  const dstIdx = app.targetNodeId ? nodeIndex.get(app.targetNodeId) : undefined;
  const varName = `app${idx}`;

  switch (app.type) {
    case "udp-echo-server": {
      const port = num(app.params.port, 9);
      return [
        `{`,
        `    UdpEchoServerHelper srv(${port});`,
        `    ApplicationContainer ${varName} = srv.Install(allNodes.Get(${srcIdx}));`,
        `    ${varName}.Start(${timeSec(app.startTime)});`,
        `    ${varName}.Stop(${timeSec(app.stopTime)});`,
        `}`,
      ].join("\n");
    }
    case "udp-echo-client": {
      if (dstIdx === undefined) return `// app${idx}: udp-echo-client missing target`;
      const port = num(app.params.port, 9);
      const maxPackets = num(app.params.maxPackets, 1);
      const interval = num(app.params.interval, 1.0);
      const size = num(app.params.packetSize, 1024);
      return [
        `{`,
        `    UdpEchoClientHelper cli(nodeIp(${dstIdx}), ${port});`,
        `    cli.SetAttribute("MaxPackets", UintegerValue(${maxPackets}));`,
        `    cli.SetAttribute("Interval", TimeValue(${timeSec(interval)}));`,
        `    cli.SetAttribute("PacketSize", UintegerValue(${size}));`,
        `    ApplicationContainer ${varName} = cli.Install(allNodes.Get(${srcIdx}));`,
        `    ${varName}.Start(${timeSec(app.startTime)});`,
        `    ${varName}.Stop(${timeSec(app.stopTime)});`,
        `}`,
      ].join("\n");
    }
    case "on-off": {
      if (dstIdx === undefined) return `// app${idx}: on-off missing target`;
      const port = num(app.params.port, 9);
      const protocol = str(app.params.protocol, "udp");
      const factory =
        protocol === "tcp" ? "ns3::TcpSocketFactory" : "ns3::UdpSocketFactory";
      const dataRate = str(app.params.dataRate, "500kbps");
      const packetSize = num(app.params.packetSize, 512);
      return [
        `{`,
        `    OnOffHelper onoff(${cppString(factory)}, InetSocketAddress(nodeIp(${dstIdx}), ${port}));`,
        `    onoff.SetAttribute("DataRate", DataRateValue(DataRate(${cppString(dataRate)})));`,
        `    onoff.SetAttribute("PacketSize", UintegerValue(${packetSize}));`,
        `    ApplicationContainer ${varName} = onoff.Install(allNodes.Get(${srcIdx}));`,
        `    ${varName}.Start(${timeSec(app.startTime)});`,
        `    ${varName}.Stop(${timeSec(app.stopTime)});`,
        `}`,
      ].join("\n");
    }
    case "bulk-send": {
      if (dstIdx === undefined) return `// app${idx}: bulk-send missing target`;
      const port = num(app.params.port, 9);
      const maxBytes = num(app.params.maxBytes, 0);
      return [
        `{`,
        `    BulkSendHelper bulk("ns3::TcpSocketFactory", InetSocketAddress(nodeIp(${dstIdx}), ${port}));`,
        `    bulk.SetAttribute("MaxBytes", UintegerValue(${maxBytes}));`,
        `    ApplicationContainer ${varName} = bulk.Install(allNodes.Get(${srcIdx}));`,
        `    ${varName}.Start(${timeSec(app.startTime)});`,
        `    ${varName}.Stop(${timeSec(app.stopTime)});`,
        `}`,
      ].join("\n");
    }
    case "packet-sink": {
      const port = num(app.params.port, 9);
      const protocol = str(app.params.protocol, "tcp");
      const factory =
        protocol === "udp" ? "ns3::UdpSocketFactory" : "ns3::TcpSocketFactory";
      return [
        `{`,
        `    PacketSinkHelper sink(${cppString(factory)}, InetSocketAddress(Ipv4Address::GetAny(), ${port}));`,
        `    ApplicationContainer ${varName} = sink.Install(allNodes.Get(${srcIdx}));`,
        `    ${varName}.Start(${timeSec(app.startTime)});`,
        `    ${varName}.Stop(${timeSec(app.stopTime)});`,
        `}`,
      ].join("\n");
    }
    case "udp-server": {
      const port = num(app.params.port, 9);
      return [
        `{`,
        `    UdpServerHelper srv(${port});`,
        `    ApplicationContainer ${varName} = srv.Install(allNodes.Get(${srcIdx}));`,
        `    ${varName}.Start(${timeSec(app.startTime)});`,
        `    ${varName}.Stop(${timeSec(app.stopTime)});`,
        `}`,
      ].join("\n");
    }
    case "udp-client": {
      if (dstIdx === undefined) return `// app${idx}: udp-client missing target`;
      const port = num(app.params.port, 9);
      const maxPackets = num(app.params.maxPackets, 320);
      const interval = num(app.params.interval, 0.05);
      const size = num(app.params.packetSize, 1024);
      return [
        `{`,
        `    UdpClientHelper cli(nodeIp(${dstIdx}), ${port});`,
        `    cli.SetAttribute("MaxPackets", UintegerValue(${maxPackets}));`,
        `    cli.SetAttribute("Interval", TimeValue(${timeSec(interval)}));`,
        `    cli.SetAttribute("PacketSize", UintegerValue(${size}));`,
        `    ApplicationContainer ${varName} = cli.Install(allNodes.Get(${srcIdx}));`,
        `    ${varName}.Start(${timeSec(app.startTime)});`,
        `    ${varName}.Stop(${timeSec(app.stopTime)});`,
        `}`,
      ].join("\n");
    }
    default:
      return `// app${idx}: unsupported type ${app.type}`;
  }
}
