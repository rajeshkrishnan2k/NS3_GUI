import { ReactFlowProvider } from "@xyflow/react";
import { AppShell } from "./components/Layout/AppShell";

function App() {
  return (
    <ReactFlowProvider>
      <AppShell />
    </ReactFlowProvider>
  );
}

export default App;
