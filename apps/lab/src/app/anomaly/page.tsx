import { Sidebar } from "@/components/sidebar";
import { SurfaceShell } from "@/components/surface-shell";

export default function Page() {
  return (
    <div className="flex">
      <Sidebar />
      <SurfaceShell capabilityKey="anomaly" defaultSubject="0x1234..." />
    </div>
  );
}
