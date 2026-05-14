import type { CodegenContext } from "../context";

export function renderNodes(ctx: CodegenContext): string {
  const { orderedNodes } = ctx;
  if (orderedNodes.length === 0) {
    return "// No nodes defined. Add nodes in the canvas to generate topology.";
  }
  const lines: string[] = [];
  lines.push("// ---- Nodes ----");
  lines.push("NodeContainer allNodes;");
  lines.push(`allNodes.Create(${orderedNodes.length});`);
  lines.push("");
  lines.push("// Index -> label map (for reference):");
  orderedNodes.forEach((n, i) => {
    lines.push(`//   [${i}] ${n.label} (${n.type})`);
  });
  return lines.join("\n");
}
