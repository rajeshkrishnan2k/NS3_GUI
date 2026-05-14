import { Info } from "lucide-react";
import { useUIStore } from "../../store/useUIStore";
import { useProjectStore } from "../../store/useProjectStore";
import {
  NODE_COMMON_SECTION,
  NODE_PROPERTY_SECTIONS,
  LINK_PROPERTY_SECTIONS,
  SIM_CONFIG_SECTIONS,
  type FieldSchema,
  type SectionSchema,
} from "../../constants/propertySchemas";
import type { SimNode, SimLink } from "../../models/types";

// ---- Field widgets ----
function FieldRow({
  schema,
  value,
  onChange,
}: {
  schema: FieldSchema;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const inputClass =
    "w-full bg-bg-primary border border-border px-2 py-1 text-xs text-text-primary outline-none focus:border-accent";
  const w = schema.widget;
  let input: React.ReactNode;

  if (w.kind === "text") {
    input = (
      <input
        type="text"
        value={(value as string | undefined) ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      />
    );
  } else if (w.kind === "number") {
    input = (
      <input
        type="number"
        value={value === undefined || value === null ? "" : String(value)}
        min={w.min}
        max={w.max}
        step={w.step ?? 1}
        onChange={(e) => {
          const s = e.target.value;
          if (s === "") {
            onChange(undefined);
            return;
          }
          const n = Number(s);
          if (Number.isFinite(n)) onChange(n);
        }}
        className={inputClass}
      />
    );
  } else if (w.kind === "select") {
    input = (
      <select
        value={(value as string | undefined) ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      >
        {(value === undefined || value === "") && <option value=""></option>}
        {w.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  } else {
    // checkbox
    input = (
      <input
        type="checkbox"
        checked={Boolean(value)}
        onChange={(e) => onChange(e.target.checked)}
        className="h-3.5 w-3.5 accent-accent"
      />
    );
  }

  return (
    <div className="flex flex-col gap-0.5 px-3 py-1.5">
      <label className="text-[10px] uppercase tracking-wide text-text-muted">
        {schema.label}
      </label>
      {input}
      {schema.help && (
        <span className="text-[10px] text-text-muted">{schema.help}</span>
      )}
    </div>
  );
}

function Section({
  section,
  getValue,
  setValue,
}: {
  section: SectionSchema;
  getValue: (key: string) => unknown;
  setValue: (key: string, v: unknown) => void;
}) {
  if (section.fields.length === 0) return null;
  return (
    <div className="border-b border-border-subtle last:border-b-0">
      <div className="px-3 pt-2 pb-1 text-[10px] uppercase tracking-wider text-text-bright font-semibold bg-bg-tertiary">
        {section.title}
      </div>
      <div className="py-1">
        {section.fields.map((f) => (
          <FieldRow
            key={f.key}
            schema={f}
            value={getValue(f.key)}
            onChange={(v) => setValue(f.key, v)}
          />
        ))}
      </div>
    </div>
  );
}

// ---- Node inspector ----
function NodeInspector({ node }: { node: SimNode }) {
  const updateNode = useProjectStore((s) => s.updateNode);

  const getValue = (key: string): unknown => {
    if (key === "__label") return node.label;
    if (key === "__pos_x") return node.position.x;
    if (key === "__pos_y") return node.position.y;
    if (key === "__pos_z") return node.position.z;
    if (key === "__mobility") return node.mobility;
    return node.properties[key];
  };

  const setValue = (key: string, v: unknown) => {
    if (key === "__label") {
      updateNode(node.id, { label: String(v ?? "") });
    } else if (key === "__pos_x" || key === "__pos_y" || key === "__pos_z") {
      const n = typeof v === "number" ? v : 0;
      const axis = key === "__pos_x" ? "x" : key === "__pos_y" ? "y" : "z";
      updateNode(node.id, { position: { ...node.position, [axis]: n } });
    } else if (key === "__mobility") {
      updateNode(node.id, { mobility: v as SimNode["mobility"] });
    } else {
      updateNode(node.id, {
        properties: { ...node.properties, [key]: v },
      });
    }
  };

  const sections = NODE_PROPERTY_SECTIONS[node.type] ?? [];

  return (
    <>
      <div className="px-3 py-2 bg-bg-tertiary border-b border-border">
        <div className="text-[10px] uppercase tracking-wider text-text-muted">
          {node.type}
        </div>
        <div className="text-sm text-text-bright">{node.label}</div>
      </div>
      <Section section={NODE_COMMON_SECTION} getValue={getValue} setValue={setValue} />
      {sections.map((s) => (
        <Section key={s.title} section={s} getValue={getValue} setValue={setValue} />
      ))}
    </>
  );
}

// ---- Link inspector ----
function LinkInspector({ link }: { link: SimLink }) {
  const updateLink = useProjectStore((s) => s.updateLink);

  const getValue = (key: string): unknown => link.channelParams[key];
  const setValue = (key: string, v: unknown) => {
    updateLink(link.id, {
      channelParams: { ...link.channelParams, [key]: v },
    });
  };

  const sections = LINK_PROPERTY_SECTIONS[link.channelType] ?? [];
  return (
    <>
      <div className="px-3 py-2 bg-bg-tertiary border-b border-border">
        <div className="text-[10px] uppercase tracking-wider text-text-muted">
          {link.channelType} link
        </div>
        <div className="text-xs text-text-bright">
          {link.source} &rarr; {link.target}
        </div>
      </div>
      {sections.length === 0 ? (
        <div className="p-4 text-xs text-text-muted">
          No configurable parameters for this channel type.
        </div>
      ) : (
        sections.map((s) => (
          <Section key={s.title} section={s} getValue={getValue} setValue={setValue} />
        ))
      )}
    </>
  );
}

// ---- Simulation config (nothing selected) ----
function ConfigInspector() {
  const config = useProjectStore((s) => s.project.config);
  const updateConfig = useProjectStore((s) => s.updateConfig);
  const nodeCount = useProjectStore((s) => s.project.nodes.length);
  const linkCount = useProjectStore((s) => s.project.links.length);

  const getValue = (key: string) => (config as unknown as Record<string, unknown>)[key];
  const setValue = (key: string, v: unknown) => updateConfig({ [key]: v } as never);

  return (
    <>
      <div className="px-3 py-2 bg-bg-tertiary border-b border-border">
        <div className="text-[10px] uppercase tracking-wider text-text-muted">Project</div>
        <div className="text-sm text-text-bright">Simulation Settings</div>
      </div>
      {SIM_CONFIG_SECTIONS.map((s) => (
        <Section key={s.title} section={s} getValue={getValue} setValue={setValue} />
      ))}
      <div className="border-b border-border-subtle">
        <div className="px-3 pt-2 pb-1 text-[10px] uppercase tracking-wider text-text-bright font-semibold bg-bg-tertiary">
          Stats
        </div>
        <div className="px-3 py-2 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-text-muted">Nodes</span>
            <span className="text-text-secondary">{nodeCount}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-text-muted">Links</span>
            <span className="text-text-secondary">{linkCount}</span>
          </div>
        </div>
      </div>
    </>
  );
}

export function PropertiesPanel() {
  const selectedId = useUIStore((s) => s.selectedElementId);
  const selectedType = useUIStore((s) => s.selectedElementType);
  const node = useProjectStore((s) =>
    selectedType === "node" && selectedId
      ? s.project.nodes.find((n) => n.id === selectedId)
      : undefined
  );
  const link = useProjectStore((s) =>
    selectedType === "link" && selectedId
      ? s.project.links.find((l) => l.id === selectedId)
      : undefined
  );

  let body: React.ReactNode;
  if (node) {
    body = <NodeInspector node={node} />;
  } else if (link) {
    body = <LinkInspector link={link} />;
  } else if (selectedId && !node && !link) {
    body = (
      <div className="flex flex-col items-center justify-center p-4 text-center h-full">
        <Info size={32} className="text-text-muted mb-3" />
        <p className="text-text-secondary text-xs">Selection not found.</p>
      </div>
    );
  } else {
    body = <ConfigInspector />;
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-1.5 px-3 h-8 border-b border-border shrink-0">
        <span className="text-xs font-medium text-text-bright uppercase tracking-wider">
          Properties
        </span>
      </div>
      <div className="flex-1 overflow-y-auto">{body}</div>
    </div>
  );
}
