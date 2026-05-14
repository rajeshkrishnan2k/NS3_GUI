import { Panel, Group, Separator } from "react-resizable-panels";
import { Toolbar } from "./Toolbar";
import { StatusBar } from "./StatusBar";
import { NodePalette } from "../Palette/NodePalette";
import { ProjectTree } from "../ProjectTree/ProjectTree";
import { SchematicEditor } from "../Canvas/SchematicEditor";
import { PropertiesPanel } from "../Properties/PropertiesPanel";
import { BottomPanel } from "../BottomPanel/BottomPanel";

const panelStyle = { overflow: "hidden" } as const;

export function AppShell() {
  return (
    <div className="flex flex-col h-full w-full bg-bg-primary text-text-primary">
      <Toolbar />

      {/* Main content wrapper — gives the Group a concrete height to fill. */}
      <div style={{ flex: 1, minHeight: 0, minWidth: 0, overflow: "hidden" }}>
        <Group id="root-group" orientation="vertical">
          {/* Top area */}
          <Panel id="top-area" defaultSize="70%" minSize="30%" style={panelStyle}>
            <Group id="middle-group" orientation="horizontal">
              {/* Left sidebar (contains a nested vertical group) */}
              <Panel
                id="left-sidebar"
                defaultSize="18%"
                minSize="10%"
                maxSize="30%"
                className="bg-bg-secondary"
                style={panelStyle}
              >
                <Group id="left-group" orientation="vertical">
                  <Panel id="project-tree" defaultSize="55%" minSize="20%" style={panelStyle}>
                    <ProjectTree />
                  </Panel>
                  <Separator className="resize-separator-v" />
                  <Panel id="node-palette" defaultSize="45%" minSize="20%" style={panelStyle}>
                    <NodePalette />
                  </Panel>
                </Group>
              </Panel>

              <Separator className="resize-separator-h" />

              {/* Center canvas */}
              <Panel id="canvas" defaultSize="60%" minSize="30%" style={panelStyle}>
                <SchematicEditor />
              </Panel>

              <Separator className="resize-separator-h" />

              {/* Right inspector */}
              <Panel
                id="inspector"
                defaultSize="22%"
                minSize="12%"
                maxSize="35%"
                className="bg-bg-secondary"
                style={panelStyle}
              >
                <PropertiesPanel />
              </Panel>
            </Group>
          </Panel>

          <Separator className="resize-separator-v" />

          {/* Bottom panel */}
          <Panel
            id="bottom-panel"
            defaultSize="30%"
            minSize="10%"
            maxSize="50%"
            className="bg-bg-secondary"
            style={panelStyle}
          >
            <BottomPanel />
          </Panel>
        </Group>
      </div>

      <StatusBar />
    </div>
  );
}
