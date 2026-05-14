import type { CodegenContext } from "../context";

function fmt(v: number): string {
  // Keep precision reasonable. NS-3 accepts double literals.
  if (!Number.isFinite(v)) return "0.0";
  const s = v.toFixed(3);
  return s.replace(/\.?0+$/, "") || "0";
}

export function renderMobility(ctx: CodegenContext): string {
  const { orderedNodes, project } = ctx;
  if (orderedNodes.length === 0) return "";
  const scale = project.config.coordinateScale || 1.0;

  const lines: string[] = [];
  lines.push("// ---- Mobility ----");
  lines.push("MobilityHelper mobility;");
  lines.push("Ptr<ListPositionAllocator> positionAlloc = CreateObject<ListPositionAllocator>();");
  for (const n of orderedNodes) {
    const x = fmt(n.position.x * scale);
    const y = fmt(n.position.y * scale);
    const z = fmt(n.position.z * scale);
    lines.push(`positionAlloc->Add(Vector(${x}, ${y}, ${z}));`);
  }
  lines.push("mobility.SetPositionAllocator(positionAlloc);");
  lines.push('mobility.SetMobilityModel("ns3::ConstantPositionMobilityModel");');
  lines.push("mobility.Install(allNodes);");

  // Per-node overrides for non-constant models.
  const overrides = orderedNodes
    .map((n, i) => ({ n, i }))
    .filter(({ n }) => n.mobility !== "constant-position");
  if (overrides.length > 0) {
    lines.push("");
    lines.push("// Non-constant mobility overrides");
    for (const { n, i } of overrides) {
      const model = mapMobilityModel(n.mobility);
      if (!model) continue;
      lines.push(`{`);
      lines.push(`    MobilityHelper m${i};`);
      if (model.attrs.length === 0) {
        lines.push(`    m${i}.SetMobilityModel(${cpp(model.type)});`);
      } else {
        const args = [cpp(model.type), ...model.attrs].join(", ");
        lines.push(`    m${i}.SetMobilityModel(${args});`);
      }
      lines.push(`    m${i}.Install(allNodes.Get(${i}));`);
      lines.push(`}`);
    }
  }

  return lines.join("\n");
}

function cpp(s: string): string {
  return '"' + s + '"';
}

function mapMobilityModel(
  model: string
): { type: string; attrs: string[] } | null {
  switch (model) {
    case "random-walk-2d":
      return {
        type: "ns3::RandomWalk2dMobilityModel",
        attrs: [cpp("Bounds"), "RectangleValue(Rectangle(-50, 50, -50, 50))"],
      };
    case "random-waypoint":
      return { type: "ns3::RandomWaypointMobilityModel", attrs: [] };
    case "constant-velocity":
      return { type: "ns3::ConstantVelocityMobilityModel", attrs: [] };
    case "gauss-markov":
      return { type: "ns3::GaussMarkovMobilityModel", attrs: [] };
    default:
      return null;
  }
}
