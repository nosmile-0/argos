import { Sidebar } from "@/components/sidebar";
import { SurfaceShell } from "@/components/surface-shell";
import { SURFACES } from "@/lib/surfaces";

export default function Page() {
  const meta = SURFACES[3];
  return (
    <div className="flex">
      <Sidebar />
      <SurfaceShell meta={meta} defaultSubject="WETH/USDC" />
    </div>
  );
}
