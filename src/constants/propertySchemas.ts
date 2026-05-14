import type { NodeType, ChannelType } from "../models/types";

export type FieldWidget =
  | { kind: "text" }
  | { kind: "number"; min?: number; max?: number; step?: number }
  | { kind: "select"; options: { value: string; label: string }[] }
  | { kind: "checkbox" };

export interface FieldSchema {
  key: string;
  label: string;
  widget: FieldWidget;
  help?: string;
}

export interface SectionSchema {
  title: string;
  fields: FieldSchema[];
}

// ---- Option lists ----
const WIFI_STANDARDS = [
  { value: "802.11a", label: "802.11a" },
  { value: "802.11b", label: "802.11b" },
  { value: "802.11g", label: "802.11g" },
  { value: "802.11n", label: "802.11n" },
  { value: "802.11ac", label: "802.11ac" },
  { value: "802.11ax", label: "802.11ax (Wi-Fi 6)" },
];

const WIFI_BANDS = [
  { value: "2.4GHz", label: "2.4 GHz" },
  { value: "5GHz", label: "5 GHz" },
  { value: "6GHz", label: "6 GHz (Wi-Fi 6E)" },
];

const MOBILITY_MODELS = [
  { value: "constant-position", label: "Constant Position" },
  { value: "random-walk-2d", label: "Random Walk 2D" },
  { value: "random-waypoint", label: "Random Waypoint" },
  { value: "constant-velocity", label: "Constant Velocity" },
  { value: "gauss-markov", label: "Gauss-Markov" },
];

// ---- Per-NodeType property sections (inside `properties`) ----
// Does NOT include label/position/mobility — those are rendered separately.
export const NODE_PROPERTY_SECTIONS: Record<NodeType, SectionSchema[]> = {
  "wifi-ap": [
    {
      title: "WiFi",
      fields: [
        { key: "ssid", label: "SSID", widget: { kind: "text" } },
        { key: "standard", label: "Standard", widget: { kind: "select", options: WIFI_STANDARDS } },
        { key: "band", label: "Band", widget: { kind: "select", options: WIFI_BANDS } },
        { key: "channel", label: "Channel", widget: { kind: "number", min: 1, step: 1 } },
        { key: "txPower", label: "Tx Power (dBm)", widget: { kind: "number", step: 0.5 } },
      ],
    },
  ],
  "wifi-sta": [
    {
      title: "WiFi",
      fields: [
        { key: "ssid", label: "SSID", widget: { kind: "text" } },
        { key: "standard", label: "Standard", widget: { kind: "select", options: WIFI_STANDARDS } },
        { key: "activeProbing", label: "Active Probing", widget: { kind: "checkbox" } },
      ],
    },
  ],
  "lte-enb": [
    {
      title: "LTE",
      fields: [
        { key: "bandwidth", label: "Bandwidth (RBs)", widget: { kind: "number", min: 6, max: 100, step: 1 } },
        { key: "earfcn", label: "EARFCN", widget: { kind: "number", min: 0, step: 1 } },
      ],
    },
  ],
  "lte-ue": [],
  "nr-gnb": [
    {
      title: "5G NR",
      fields: [
        { key: "numerology", label: "Numerology", widget: { kind: "number", min: 0, max: 4, step: 1 } },
        { key: "bandwidth", label: "Bandwidth (MHz)", widget: { kind: "number", min: 1, step: 1 } },
        { key: "centerFrequency", label: "Center Freq (Hz)", widget: { kind: "number", min: 0, step: 1e6 } },
      ],
    },
  ],
  "nr-ue": [],
  "csma-node": [
    {
      title: "CSMA",
      fields: [
        { key: "dataRate", label: "Data Rate", widget: { kind: "text" }, help: 'e.g. "100Mbps"' },
        { key: "delay", label: "Delay", widget: { kind: "text" }, help: 'e.g. "6560ns"' },
      ],
    },
  ],
  "p2p-node": [
    {
      title: "Point-to-Point",
      fields: [
        { key: "dataRate", label: "Data Rate", widget: { kind: "text" }, help: 'e.g. "5Mbps"' },
        { key: "delay", label: "Delay", widget: { kind: "text" }, help: 'e.g. "2ms"' },
      ],
    },
  ],
  router: [],
};

// Common section: label + position + mobility (applies to every node).
export const NODE_COMMON_SECTION: SectionSchema = {
  title: "Node",
  fields: [
    { key: "__label", label: "Label", widget: { kind: "text" } },
    { key: "__pos_x", label: "Position X", widget: { kind: "number", step: 1 } },
    { key: "__pos_y", label: "Position Y", widget: { kind: "number", step: 1 } },
    { key: "__pos_z", label: "Position Z", widget: { kind: "number", step: 0.5 } },
    {
      key: "__mobility",
      label: "Mobility",
      widget: { kind: "select", options: MOBILITY_MODELS },
    },
  ],
};

// ---- Per-ChannelType link params (inside `channelParams`) ----
export const LINK_PROPERTY_SECTIONS: Record<ChannelType, SectionSchema[]> = {
  p2p: [
    {
      title: "Point-to-Point Link",
      fields: [
        { key: "dataRate", label: "Data Rate", widget: { kind: "text" }, help: 'e.g. "5Mbps"' },
        { key: "delay", label: "Delay", widget: { kind: "text" }, help: 'e.g. "2ms"' },
      ],
    },
  ],
  csma: [
    {
      title: "CSMA Link",
      fields: [
        { key: "dataRate", label: "Data Rate", widget: { kind: "text" } },
        { key: "delay", label: "Delay", widget: { kind: "text" } },
      ],
    },
  ],
  wifi: [
    {
      title: "WiFi Link",
      fields: [
        { key: "standard", label: "Standard (override)", widget: { kind: "select", options: WIFI_STANDARDS } },
      ],
    },
  ],
  lte: [],
  nr: [],
};

// ---- Simulation Config section (shown when nothing is selected) ----
export const SIM_CONFIG_SECTIONS: SectionSchema[] = [
  {
    title: "Simulation",
    fields: [
      { key: "duration", label: "Duration (s)", widget: { kind: "number", min: 0, step: 0.5 } },
      { key: "seed", label: "RNG Seed", widget: { kind: "number", min: 1, step: 1 } },
      { key: "runNumber", label: "Run Number", widget: { kind: "number", min: 1, step: 1 } },
      { key: "coordinateScale", label: "Coord Scale", widget: { kind: "number", min: 0.01, step: 0.1 }, help: "canvas units -> meters" },
    ],
  },
  {
    title: "Tracing",
    fields: [
      { key: "enablePcap", label: "Enable pcap", widget: { kind: "checkbox" } },
      { key: "enableAsciiTrace", label: "Enable ASCII trace", widget: { kind: "checkbox" } },
      { key: "enableFlowMonitor", label: "Enable FlowMonitor", widget: { kind: "checkbox" } },
      { key: "enableNetAnim", label: "Enable NetAnim", widget: { kind: "checkbox" } },
    ],
  },
];
