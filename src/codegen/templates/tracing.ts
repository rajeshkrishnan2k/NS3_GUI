import type { CodegenContext } from "../context";

// Because helpers emitted by wired/wifi are scoped inside { } blocks, we can't
// attach pcap directly to them here. Use NetDevice-level pcap hooks via the
// `PcapHelperForDevice` hierarchy exposed on the helpers, but since those are
// out of scope, fall back to generic tracing via `NodeList` iteration when
// possible, or just enable FlowMonitor / NetAnim which operate globally.

export function renderTracing(ctx: CodegenContext): { pre: string; post: string } {
  const pre: string[] = [];
  const post: string[] = [];
  const cfg = ctx.project.config;

  if (cfg.enableFlowMonitor) {
    pre.push("// ---- FlowMonitor ----");
    pre.push("FlowMonitorHelper flowmonHelper;");
    pre.push("Ptr<FlowMonitor> flowMonitor = flowmonHelper.InstallAll();");
    post.push('flowMonitor->SerializeToXmlFile("flowmon.xml", true, true);');
  }

  if (cfg.enableNetAnim) {
    pre.push("// ---- NetAnim ----");
    pre.push('AnimationInterface anim("animation.xml");');
  }

  if (cfg.enablePcap) {
    pre.push("// ---- PCAP tracing (all NetDevices) ----");
    pre.push("for (uint32_t i = 0; i < NodeList::GetNNodes(); ++i) {");
    pre.push("    Ptr<Node> node = NodeList::GetNode(i);");
    pre.push("    for (uint32_t d = 0; d < node->GetNDevices(); ++d) {");
    pre.push("        Ptr<NetDevice> dev = node->GetDevice(d);");
    pre.push("        Ptr<PointToPointNetDevice> p2p = DynamicCast<PointToPointNetDevice>(dev);");
    pre.push("        Ptr<CsmaNetDevice> csmaDev = DynamicCast<CsmaNetDevice>(dev);");
    pre.push("        if (p2p) {");
    pre.push("            PointToPointHelper helper;");
    pre.push('            helper.EnablePcap("sim", dev, true);');
    pre.push("        } else if (csmaDev) {");
    pre.push("            CsmaHelper helper;");
    pre.push('            helper.EnablePcap("sim", dev, true);');
    pre.push("        }");
    pre.push("    }");
    pre.push("}");
  }

  if (cfg.enableAsciiTrace) {
    pre.push("// ---- ASCII tracing ----");
    pre.push("AsciiTraceHelper asciiHelper;");
    pre.push(
      'Ptr<OutputStreamWrapper> asciiStream = asciiHelper.CreateFileStream("sim.tr");'
    );
    pre.push("// Attach to each PointToPointHelper/CsmaHelper as needed.");
  }

  return { pre: pre.join("\n"), post: post.join("\n") };
}
