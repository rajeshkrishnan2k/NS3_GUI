import type { SimProject } from "../models/types";
import { buildNodeIndex, planNetworks } from "./ipAllocator";
import type { CodegenContext } from "./context";
import { indent } from "./context";
import { renderHeader } from "./templates/header";
import { renderNodes } from "./templates/nodes";
import { renderMobility } from "./templates/mobility";
import { renderInternet } from "./templates/internet";
import { renderWired } from "./templates/wired";
import { renderWifi } from "./templates/wifi";
import { renderApplications } from "./templates/applications";
import { renderTracing } from "./templates/tracing";
import {
  renderMainOpen,
  renderMainClose,
  renderRunner,
} from "./templates/runner";

export function generateScript(project: SimProject): string {
  const plan = planNetworks(project);
  const { index: nodeIndex, order: orderedNodes } = buildNodeIndex(project.nodes);

  const hasP2p = plan.groups.some((g) => g.kind === "p2p");
  const hasCsma = plan.groups.some((g) => g.kind === "csma");
  const hasWifi = plan.groups.some((g) => g.kind === "wifi");
  const cfg = project.config;

  const ctx: CodegenContext = {
    project,
    plan,
    nodeIndex,
    orderedNodes,
    hasP2p,
    hasCsma,
    hasWifi,
    hasFlowMonitor: cfg.enableFlowMonitor,
    hasNetAnim: cfg.enableNetAnim,
    hasMobility: project.nodes.length > 0,
  };

  const header = renderHeader(ctx);
  const mainOpen = renderMainOpen(ctx);

  const bodyParts: string[] = [];
  const push = (s: string) => {
    if (s && s.trim().length > 0) bodyParts.push(s);
  };

  push(renderNodes(ctx));
  push(renderMobility(ctx));
  push(renderInternet(ctx));
  push(renderWired(ctx));
  push(renderWifi(ctx));
  push(renderApplications(ctx));

  const tracing = renderTracing(ctx);
  push(tracing.pre);
  push(renderRunner(ctx));

  const body = bodyParts.join("\n\n");
  const mainClose = renderMainClose(tracing.post);

  return [header, mainOpen, "", indent(body, 1), "", mainClose, ""].join("\n");
}

export { planNetworks } from "./ipAllocator";
