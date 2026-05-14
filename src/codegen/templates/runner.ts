import type { CodegenContext } from "../context";

export function renderRunner(ctx: CodegenContext): string {
  const { project } = ctx;
  const cfg = project.config;
  const lines: string[] = [];
  lines.push("// ---- Routing + Simulator ----");
  lines.push("Ipv4GlobalRoutingHelper::PopulateRoutingTables();");
  lines.push(`Simulator::Stop(Seconds(${cfg.duration}));`);
  return lines.join("\n");
}

export function renderMainOpen(ctx: CodegenContext): string {
  const cfg = ctx.project.config;
  return [
    "int",
    "main(int argc, char* argv[])",
    "{",
    `    // Simulation config`,
    `    double duration = ${cfg.duration};`,
    `    uint32_t seed = ${cfg.seed};`,
    `    uint32_t runNumber = ${cfg.runNumber};`,
    "",
    "    CommandLine cmd(__FILE__);",
    '    cmd.AddValue("duration", "Simulation duration in seconds", duration);',
    '    cmd.AddValue("seed", "RNG seed", seed);',
    '    cmd.AddValue("run", "RNG run number", runNumber);',
    "    cmd.Parse(argc, argv);",
    "",
    "    RngSeedManager::SetSeed(seed);",
    "    RngSeedManager::SetRun(runNumber);",
  ].join("\n");
}

export function renderMainClose(post: string): string {
  const postIndented = post
    .split("\n")
    .filter((l) => l.length > 0)
    .map((l) => "    " + l)
    .join("\n");
  return [
    "    Simulator::Run();",
    postIndented,
    "    Simulator::Destroy();",
    "    return 0;",
    "}",
  ]
    .filter((l) => l.length > 0)
    .join("\n");
}
