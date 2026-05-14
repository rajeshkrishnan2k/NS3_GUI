import { memo } from "react";
import type { NodeProps } from "@xyflow/react";
import { Wifi, Radio, Signal, Router, Cable } from "lucide-react";
import { BaseSimNode } from "./BaseSimNode";

const ICON_SIZE = 22;

export const WifiStaNode = memo((props: NodeProps) => (
  <BaseSimNode nodeProps={props} icon={<Wifi size={ICON_SIZE} />} />
));
WifiStaNode.displayName = "WifiStaNode";

export const WifiApNode = memo((props: NodeProps) => (
  <BaseSimNode nodeProps={props} icon={<Wifi size={ICON_SIZE} />} />
));
WifiApNode.displayName = "WifiApNode";

export const LteUeNode = memo((props: NodeProps) => (
  <BaseSimNode nodeProps={props} icon={<Signal size={ICON_SIZE} />} />
));
LteUeNode.displayName = "LteUeNode";

export const LteEnbNode = memo((props: NodeProps) => (
  <BaseSimNode nodeProps={props} icon={<Radio size={ICON_SIZE} />} />
));
LteEnbNode.displayName = "LteEnbNode";

export const NrUeNode = memo((props: NodeProps) => (
  <BaseSimNode nodeProps={props} icon={<Signal size={ICON_SIZE} />} />
));
NrUeNode.displayName = "NrUeNode";

export const NrGnbNode = memo((props: NodeProps) => (
  <BaseSimNode nodeProps={props} icon={<Radio size={ICON_SIZE} />} />
));
NrGnbNode.displayName = "NrGnbNode";

export const CsmaNode = memo((props: NodeProps) => (
  <BaseSimNode nodeProps={props} icon={<Cable size={ICON_SIZE} />} />
));
CsmaNode.displayName = "CsmaNode";

export const P2pNode = memo((props: NodeProps) => (
  <BaseSimNode nodeProps={props} icon={<Cable size={ICON_SIZE} />} />
));
P2pNode.displayName = "P2pNode";

export const RouterNode = memo((props: NodeProps) => (
  <BaseSimNode nodeProps={props} icon={<Router size={ICON_SIZE} />} />
));
RouterNode.displayName = "RouterNode";

// Node type registry for React Flow
export const nodeTypes = {
  "wifi-sta": WifiStaNode,
  "wifi-ap": WifiApNode,
  "lte-ue": LteUeNode,
  "lte-enb": LteEnbNode,
  "nr-ue": NrUeNode,
  "nr-gnb": NrGnbNode,
  "csma-node": CsmaNode,
  "p2p-node": P2pNode,
  router: RouterNode,
};
