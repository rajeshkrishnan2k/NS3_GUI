import type { SimNode, SimProject } from "../models/types";
import type { NetworkPlan } from "./ipAllocator";

export interface CodegenContext {
  project: SimProject;
  plan: NetworkPlan;
  nodeIndex: Map<string, number>;
  orderedNodes: SimNode[];
  hasP2p: boolean;
  hasCsma: boolean;
  hasWifi: boolean;
  hasFlowMonitor: boolean;
  hasNetAnim: boolean;
  hasMobility: boolean;
}

const IND = "    ";

export function indent(text: string, level = 1): string {
  const pad = IND.repeat(level);
  return text
    .split("\n")
    .map((l) => (l.length === 0 ? l : pad + l))
    .join("\n");
}

// Sanitize a string to be a safe C identifier fragment.
export function safeId(s: string): string {
  return s.replace(/[^A-Za-z0-9_]/g, "_");
}

// Wrap text in a C++ string literal, escaping quotes/backslashes.
export function cppString(s: string): string {
  return '"' + s.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
}
