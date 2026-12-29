import type { ReactNode } from "react";
import { PanelProvider } from "@/components/panel/PanelProvider";
import PanelShell from "@/components/panel/PanelShell";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <PanelProvider>
      <PanelShell>{children}</PanelShell>
    </PanelProvider>
  );
}
