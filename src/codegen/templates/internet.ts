import type { CodegenContext } from "../context";

export function renderInternet(ctx: CodegenContext): string {
  if (ctx.orderedNodes.length === 0) return "";
  return [
    "// ---- Internet stack ----",
    "InternetStackHelper internet;",
    "internet.Install(allNodes);",
    "",
    "Ipv4AddressHelper address;",
  ].join("\n");
}
